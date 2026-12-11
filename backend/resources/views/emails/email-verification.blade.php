<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <title>Verify your email address - JEB Incubator</title>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Open Sans', Arial, sans-serif;
            line-height: 1.6;
            color: #374151;
            background-color: #f9fafb;
            padding: 20px;
        }
        
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 16px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #C174F2 0%, #CB90F1 100%);
            padding: 40px 32px;
            text-align: center;
            color: white;
        }
        
        .logo {
            width: 60px;
            height: 60px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
        }
        
        .header h1 {
            font-family: 'Montserrat', Arial, sans-serif;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 8px;
        }
        
        .header p {
            font-size: 16px;
            opacity: 0.9;
        }
        
        .content {
            padding: 40px 32px;
        }
        
        .greeting {
            font-size: 18px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 20px;
        }
        
        .message {
            font-size: 16px;
            line-height: 1.6;
            color: #374151;
            margin-bottom: 30px;
        }
        
        .verification-box {
            background-color: #f0fdf4;
            border: 2px solid #bbf7d0;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
            text-align: center;
        }
        
        .verification-box .icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        
        .verification-box h3 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #065f46;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 12px;
        }
        
        .verification-box p {
            color: #047857;
            font-size: 14px;
        }
        
        .button-container {
            text-align: center;
            margin: 35px 0;
        }
        
        .btn-primary {
            display: inline-block;
            padding: 16px 32px;
            background: linear-gradient(135deg, #C174F2 0%, #CB90F1 100%);
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 12px;
            font-weight: 600;
            font-size: 16px;
            box-shadow: 0 10px 15px -3px rgba(193, 116, 242, 0.3);
            transition: all 0.2s;
        }
        
        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 20px 25px -5px rgba(193, 116, 242, 0.4);
        }
        
        .backup-link {
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            padding: 16px;
            border-radius: 8px;
            margin: 20px 0;
            word-break: break-all;
            font-size: 12px;
            color: #6b7280;
        }
        
        .security-info {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
        }
        
        .security-info h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #92400e;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
        }
        
        .security-info ul {
            margin: 0;
            padding-left: 20px;
            color: #92400e;
        }
        
        .security-info li {
            margin-bottom: 8px;
            font-size: 14px;
        }
        
        .footer {
            background-color: #f9fafb;
            padding: 32px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }
        
        .footer p {
            font-size: 14px;
            color: #6b7280;
            margin-bottom: 8px;
        }
        
        .footer .company {
            font-weight: 600;
            color: #374151;
        }
        
        .divider {
            height: 1px;
            background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
            margin: 30px 0;
        }
        
        @media only screen and (max-width: 600px) {
            .email-container {
                margin: 10px;
                border-radius: 12px;
            }
            
            .header, .content, .footer {
                padding: 24px 20px;
            }
            
            .btn-primary {
                padding: 14px 24px;
                font-size: 14px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo"></div>
            <h1>Verify your email</h1>
            <p>One final step to activate your account</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hello {{ $user->firstname ?? $user->name }}!
            </div>
            
            <div class="message">
                Thank you for signing up on <strong>JEB Incubator</strong>! We're excited to welcome you to our community of entrepreneurs and innovators.
            </div>
            
            <div class="verification-box">
                <div class="icon">✉️</div>
                <h3>Account activation required</h3>
                <p>For security reasons, please confirm your email address by clicking the button below.</p>
            </div>
            
            <div class="button-container">
                <a href="{{ $url }}" class="btn-primary">
                    ✅ Verify my email address
                </a>
            </div>
            
            <div class="divider"></div>
            
            <p style="color: #6b7280; text-align: center; margin-bottom: 16px;">
                If the button doesn't work, you can copy-paste this link into your browser:
            </p>
            
            <div class="backup-link">
                {{ $url }}
            </div>
            
            <div class="security-info">
                <h4>Security information</h4>
                <ul>
                    <li>This verification link expires in <strong>24 hours</strong></li>
                    <li>If you didn't create an account, ignore this email</li>
                    <li>For your security, never share this link</li>
                    <li>If you encounter problems, contact our support</li>
                </ul>
            </div>
            
            <div class="message" style="margin-top: 30px;">
                Once your email is verified, you'll be able to access all platform features and start exploring investment and entrepreneurship opportunities.
            </div>
            
            <div class="message">
                <strong>Welcome to the JEB ecosystem! 🎉</strong>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p class="company">JEB Incubator</p>
            <p>Your partner for innovation and entrepreneurship</p>
            <p>This email was sent automatically, please do not reply.</p>
        </div>
    </div>
</body>
</html>