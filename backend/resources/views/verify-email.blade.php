<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Verification - JEB Incubator</title>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Open Sans', Arial, sans-serif;
            background: #ffffff;
            margin: 0;
            padding: 20px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .container {
            background: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
            max-width: 500px;
            width: 100%;
            text-align: center;
            border: 1px solid #e5e7eb;
        }
        
        .logo {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #C174F2 0%, #CB90F1 100%);
            border-radius: 12px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            color: white;
        }
        
        .header h1 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #111827;
            font-size: 26px;
            font-weight: 700;
            margin-bottom: 8px;
        }
        
        .header p {
            color: #6b7280;
            font-size: 15px;
            margin-bottom: 30px;
        }
        
        .status-box {
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .status-success {
            background: #f0fdf4;
            color: #047857;
            border: 2px solid #bbf7d0;
        }
        
        .status-error {
            background: #fef2f2;
            color: #dc2626;
            border: 2px solid #fecaca;
        }
        
        .status-info {
            background: linear-gradient(135deg, #fef7ff, #f3e8ff);
            color: #7c3aed;
            border: 2px solid #e9d5ff;
        }
        
        .btn {
            display: inline-block;
            padding: 16px 32px;
            background: linear-gradient(135deg, #C174F2 0%, #CB90F1 100%);
            color: white;
            text-decoration: none;
            border-radius: 12px;
            font-weight: 600;
            font-size: 16px;
            font-family: 'Montserrat', Arial, sans-serif;
            box-shadow: 0 10px 15px -3px rgba(193, 116, 242, 0.3);
            transition: all 0.2s ease;
            margin-top: 20px;
        }
        
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 20px 25px -5px rgba(193, 116, 242, 0.4);
        }
        
        .message {
            font-size: 16px;
            line-height: 1.6;
            color: #374151;
            margin: 20px 0;
        }
        
        @media (max-width: 480px) {
            .container {
                padding: 30px 24px;
                margin: 10px;
            }
            
            .header h1 {
                font-size: 22px;
            }
            
            .btn {
                padding: 14px 24px;
                font-size: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">🚀</div>
        
        <div class="header">
            <h1>Email Verification</h1>
            <p>Complete your account setup</p>
        </div>

        @if(isset($status))
            @if($status === 'verified')
                <div class="status-box status-success">
                    <h3>✅ Email Verified Successfully!</h3>
                    <p>Your email has been verified. You can now access all platform features.</p>
                </div>
                <a href="{{ url('/') }}" class="btn">🔑 Go to Platform</a>
                
            @elseif($status === 'already_verified')
                <div class="status-box status-info">
                    <h3>ℹ️ Email Already Verified</h3>
                    <p>Your email address has already been verified.</p>
                </div>
                <a href="{{ url('/') }}" class="btn">🔑 Go to Platform</a>
                
            @elseif($status === 'invalid')
                <div class="status-box status-error">
                    <h3>❌ Invalid Verification Link</h3>
                    <p>This verification link is invalid or has expired. Please request a new verification email.</p>
                </div>
                <a href="{{ url('/resend-verification') }}" class="btn">📧 Resend Verification Email</a>
                
            @else
                <div class="status-box status-error">
                    <h3>❌ Verification Failed</h3>
                    <p>Something went wrong during email verification. Please try again or contact support.</p>
                </div>
                <a href="{{ url('/contact') }}" class="btn">💬 Contact Support</a>
            @endif
        @else
            <div class="status-box status-info">
                <h3>📧 Verification Required</h3>
                <p>Please check your email and click the verification link to activate your account.</p>
            </div>
            
            <div class="message">
                If you haven't received the email, please check your spam folder or request a new verification email.
            </div>
            
            <a href="{{ url('/resend-verification') }}" class="btn">📧 Resend Verification Email</a>
        @endif
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 14px;">
                <strong>JEB Incubator</strong><br>
                Your partner for innovation and entrepreneurship
            </p>
        </div>
    </div>
</body>
</html>