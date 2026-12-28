<?php

namespace App\Http\Controllers;

use App\Models\Deposit;
use App\Models\User;
use Exception;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DepositController extends Controller
{

    public function index(Request $request): JsonResponse
    {
        return response()->json(Deposit::query()->where('user_id', $request->user()->id)->where('status', 'completed')->latest()->get()->makeHidden(['user_id', 'id']));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'amount' => ['required', 'numeric', 'min:1'],
            'phone' => ['required', 'string', 'max:30'],
        ]);

        try {

            $user = $request->user();
            $amount = $request->amount;

            $timestamp = date('YmdHis');
            $callback = route('mpesacallback', uniqid());
            $phoneNumber = $this->formattedPhone($request->phone);

            $data = [
                'BusinessShortCode' => env('C2B_SHORTCODE'),
                'Password' => base64_encode(env('C2B_SHORTCODE') . env('C2B_PASSKEY') . $timestamp),
                'Timestamp' => $timestamp,
                'TransactionType' => env('C2B_TRANSACTION_TYPE'),
                'Amount' => $amount,
                'PartyA' => $phoneNumber,
                'PartyB' =>  env('C2B_SHORTCODE'),
                'PhoneNumber' => $phoneNumber,
                'CallBackURL' => $callback,
                'AccountReference' => $user->reference,
                'TransactionDesc' => 'Payment',
            ];

            $url = env('MPESA_BASE_URL') . 'mpesa/stkpush/v1/processrequest';

            $data = $this->submit_request($url, json_encode($data));

            $response = json_decode($data);

            if ($this->isValidJson($data)) {
                if (!isset($response->ResponseCode) || $response->ResponseCode != "0") {
                    Log::info($data);
                    return response()->json(['message'=>'Failed to process deposit. Please try again.1'], 500);
                }
                
                Deposit::create([
                    'user_id' => $user->id,
                    'type' => 'deposit',
                    'merchant_request_id' => $response->MerchantRequestID,
                    'amount' => $amount,
                    'phone' => $phoneNumber,
                    'method' => 'Mpesa',
                    'reference' => $user->reference,
                ]);
                
                return response()->json(['message' => 'Deposit request initiated. Check your device to complete Payment'], 201);
            } else {
                return response()->json(['message'=>'Failed to process deposit. Please try again.2'], 500);
            }
            
        } catch (\Exception $e) {
            Log::info($e);
            return response()->json(['message'=>'Failed to process deposit. Please try again.3'], 500);
        }
    }

    protected function formattedPhone(string $phone)
    {
        $phone = preg_replace('/\D/', '', $phone);

        if (substr($phone, 0, 1) === '0') {
            $phone = '254' . substr($phone, 1);
        } elseif (substr($phone, 0, 3) !== '254') {
            $phone = '254' . $phone;
        }

        return $phone;
    }

    public function submit_request($url, $data)
    {
        $client = new Client();

        try {

            $cred_url = env('MPESA_BASE_URL') . 'oauth/v1/generate?grant_type=client_credentials';

            $credentials = base64_encode(env('C2B_CONSUMER_KEY') . ':' . env('C2B_CONSUMER_SECRET'));

            $request = $client->get($cred_url, [
                'headers' => [
                    'content-type' => 'application/json',
                    'Authorization' => 'Basic ' . $credentials
                ],
            ]);

            if ($body = $request->getBody()) {
                $response = $body->getContents();
            } else {
                return false;
            }

            $response = @json_decode($response);
            $access_token = @$response->access_token;
        } catch (RequestException $e) {
            $response = $e->getMessage();
        }

        if (empty($access_token)) {
            return false;
        } else {
            try {
                $request = $client->post($url, [
                    'headers' => [
                        'content-type' => 'application/json',
                        'Authorization' => 'Bearer ' . $access_token,
                    ],
                    'body' => $data,
                ]);
                if ($body = $request->getBody()) {
                    $response = $body->getContents();
                } else {
                    return false;
                }
            } catch (RequestException $e) {
                $response = $e->getResponse();

                if ($response) {
                    $response = $response->getBody()->getContents();
                    Log::info($response);
                } else {
                    return false;
                }
            }


            return $response;
        }
    }

    protected function isValidJson($string)
    {
        json_decode($string);
        return json_last_error() === JSON_ERROR_NONE;
    }

    public function mpesaCallback(Request $request)
    {
        $data = $request->input('Body.stkCallback');
    
        $merchantRequestID = $data['MerchantRequestID'] ?? null;
        $checkoutRequestID = $data['CheckoutRequestID'] ?? null;
        $resultCode = $data['ResultCode'] ?? null;
        $resultDesc = $data['ResultDesc'] ?? null;
    
        $metadata = collect($data['CallbackMetadata']['Item'] ?? [])
            ->pluck('Value', 'Name');
    
        $amount = $metadata->get('Amount');
        $mpesaReceiptNumber = $metadata->get('MpesaReceiptNumber');
        $balance = $metadata->get('Balance');
        $transactionDate = $metadata->get('TransactionDate');
        $phoneNumber = $metadata->get('PhoneNumber');
        
        if ($resultCode == 0 && $mpesaReceiptNumber) {
            DB::transaction(function () use ($merchantRequestID, $mpesaReceiptNumber, $amount) {
        
                $deposit = Deposit::where('merchant_request_id', $merchantRequestID)
                    ->whereNull('transaction_id')
                    ->where('status', 'pending')
                    ->lockForUpdate()
                    ->first();
        
                if ($deposit) {
                    $deposit->update([
                        'status' => 'completed',
                        'transaction_id' => $mpesaReceiptNumber
                    ]);
        
                    $deposit->user->increment('balance', $amount);
                }
            }, 3);
        } elseif ($resultCode != 0) {
            Deposit::where('merchant_request_id', $merchantRequestID)
                ->where('status', 'pending')
                ->update([
                    'status' => 'failed'
                ]);
        }
    
        return response()->json([
            'ResultCode' => 0,
            'ResultDesc' => 'Accepted',
        ]);
    }

    public function ConfirmPayment(Request $request)
    {
        $data = $request->getContent();
        
        Log::info($data);

        // $json = json_decode($data);

        // if (!Deposit::where(['transaction_id' => $json->TransID])->exists()) {
        //     $user = User::where('reference', $json->BillRefNumber)->first();

        //     if ($user != null) {

        //         DB::beginTransaction();

        //         try {

        //             $user->increment('balance', $json->TransAmount);

        //             Deposit::create([
        //                 'user_id' => $user->id,
        //                 'type' => 'deposit',
        //                 'amount' => $json->TransAmount,
        //                 'phone' => $user->phone,
        //                 'status' => 'completed',
        //                 'method' => 'Mpesa',
        //                 'transaction_id' => $json->TransID,
        //                 'reference' => $json->BillRefNumber,
        //             ]);

        //             DB::commit();
        //         } catch (\Exception $e) {
        //             DB::rollBack();
        //             Log::info('Deposit failed: ' . $e->getMessage());
        //         }
        //     }
        // }

        return response()->json(['success' => 'success']);
    }
    
    public function register()
    {
        $url = 'https://api.safaricom.co.ke/mpesa/c2b/v2/registerurl';

       return $body = json_encode([
            "ShortCode" =>  env('C2B_SHORTCODE'),
            "ResponseType" => "Completed",
            "ConfirmationURL" => route('mpesaconfirmation'),
            "ValidationURL" => route('mpesavalidate')
        ]);

        return $this->submit_request($url, $body);
    }
    
    public function validatePayment(){
        return response()->json([
            'ResultCode' => 0,
            'ResultDesc' => 'Accepted',
        ]);
    }
}
