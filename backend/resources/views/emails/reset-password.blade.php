<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <title>Password Reset - JEB Incubator</title>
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
        
        .reset-box {
            background-color: #fef3c7;
            border: 2px solid #fcd34d;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
            text-align: center;
        }
        
        .reset-box .icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        
        .reset-box h3 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #92400e;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 12px;
        }
        
        .reset-box p {
            color: #a16207;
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
            background-color: #fef2f2;
            border-left: 4px solid #ef4444;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
        }
        
        .security-info h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #dc2626;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
        }
        
        .security-info ul {
            margin: 0;
            padding-left: 20px;
            color: #dc2626;
        }
        
        .security-info li {
            margin-bottom: 8px;
            font-size: 14px;
        }
        
        .timer-box {
            background: linear-gradient(135deg, #fee2e2, #fecaca);
            border: 1px solid #fca5a5;
            padding: 20px;
            border-radius: 12px;
            margin: 25px 0;
            text-align: center;
        }
        
        .timer-box .clock-icon {
            font-size: 32px;
            margin-bottom: 12px;
        }
        
        .timer-box p {
            color: #991b1b;
            font-weight: 600;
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
            <h1>Password Reset</h1>
            <p>Secure your account with just a few clicks</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hello {{ $user->firstname ?? $user->name }}!
            </div>
            
            <div class="message">
                We received a password reset request for your JEB Incubator account associated with the email address <strong>{{ $user->email }}</strong>.
            </div>
            
            <div class="reset-box">
                <div class="icon">🔑</div>
                <h3>Reset request</h3>
                <p>Click the button below to create a new secure password.</p>
            </div>
            
            <div class="button-container">
                <a href="{{ $resetUrl }}" class="btn-primary">
                    🔄 Reset my password
                </a>
            </div>
            
            <div class="timer-box">
                <div class="clock-icon">⏰</div>
                <p>This link expires in 60 minutes for your security</p>
            </div>
            
            <div class="divider"></div>
            
            <p style="color: #6b7280; text-align: center; margin-bottom: 16px;">
                If the button doesn't work, you can copy-paste this link into your browser:
            </p>
            
            <div class="backup-link">
                {{ $resetUrl }}
            </div>
            
            <div class="security-info">
                <h4>🛡️ Important security information</h4>
                <ul>
                    <li><strong>Limited validity:</strong> This link expires in 60 minutes</li>
                    <li><strong>Single use:</strong> The link can only be used once</li>
                    <li><strong>Not your request?</strong> If you didn't request this reset, ignore this email</li>
                    <li><strong>Current password:</strong> It remains unchanged until you create a new one</li>
                    <li><strong>Need help?</strong> Contact our support if you encounter difficulties</li>
                </ul>
            </div>
            
            <div class="message">
                <strong>Security tip:</strong> Choose a strong password containing at least 8 characters with uppercase, lowercase, numbers and symbols.
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p class="company">JEB Incubator</p>
            <p>Your security is our priority</p>
            <p>This email was sent automatically, please do not reply.</p>
        </div>
    </div>
</body>
</html>