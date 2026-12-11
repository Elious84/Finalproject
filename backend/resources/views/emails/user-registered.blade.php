<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <title>Welcome to JEB Incubator!</title>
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
        
        .success-box {
            background-color: #f0fdf4;
            border: 2px solid #bbf7d0;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
            text-align: center;
        }
        
        .success-box .icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        
        .success-box h3 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #065f46;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 12px;
        }
        
        .success-box p {
            color: #047857;
            font-size: 14px;
        }
        
        .account-info {
            background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
            border: 1px solid #d1d5db;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .account-info h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #374151;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
        }
        
        .info-grid {
            display: grid;
            gap: 12px;
        }
        
        .info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .info-item:last-child {
            border-bottom: none;
        }
        
        .info-label {
            font-weight: 600;
            color: #6b7280;
            font-size: 14px;
        }
        
        .info-value {
            font-weight: 600;
            color: #111827;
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
        
        .welcome-features {
            background-color: #fef7ff;
            border: 1px solid #e9d5ff;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .welcome-features h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #7c3aed;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .features-list {
            list-style: none;
            margin: 0;
            padding: 0;
        }
        
        .features-list li {
            display: flex;
            align-items: center;
            margin-bottom: 12px;
            color: #6b46c1;
            font-size: 14px;
        }
        
        .features-list li:before {
            content: "";
            margin-right: 12px;
            font-size: 16px;
        }
        
        .cta-box {
            background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
            border: 1px solid #a5b4fc;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
            text-align: center;
        }
        
        .cta-box h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #3730a3;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 12px;
        }
        
        .cta-box p {
            color: #4338ca;
            font-size: 14px;
            margin-bottom: 20px;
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
            
            .info-item {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">🎉</div>
            <h1>Welcome to JEB Incubator!</h1>
            <p>Your entrepreneurial journey starts now</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hello {{ $user->firstname ?? $user->name }}!
            </div>
            
            <div class="message">
                Congratulations! Your JEB Incubator account has been successfully created. We're thrilled to welcome you to our community of entrepreneurs, investors, and innovators.
            </div>
            
            <div class="success-box">
                <div class="icon">✅</div>
                <h3>Account created successfully!</h3>
                <p>You are now part of the JEB Incubator entrepreneurial ecosystem.</p>
            </div>
            
            <div class="account-info">
                <h4>📋 Your account information</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">Full name:</span>
                        <span class="info-value">{{ $user->name }} {{ $user->firstname ?? '' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Email address:</span>
                        <span class="info-value">{{ $user->email }}</span>
                    </div>
                    @if($user->role)
                    <div class="info-item">
                        <span class="info-label">Role:</span>
                        <span class="info-value">{{ ucfirst($user->role) }}</span>
                    </div>
                    @endif
                    <div class="info-item">
                        <span class="info-label">Creation date:</span>
                        <span class="info-value">{{ now()->format('d/m/Y à H:i') }}</span>
                    </div>
                </div>
            </div>
            
            <div class="welcome-features">
                <h4>🌟 Discover what you can do:</h4>
                <ul class="features-list">
                    <li>Access exclusive investment opportunities</li>
                    <li>Connect with entrepreneurs and investors</li>
                    <li>Participate in events and webinars</li>
                    <li>Browse ecosystem news</li>
                    <li>Manage your profile and preferences</li>
                </ul>
            </div>
            
            <div class="cta-box">
                <h4>Ready to get started?</h4>
                <p>Login now to explore all platform features.</p>
            </div>
            
            <div class="button-container">
                <a href="{{ $loginUrl }}" class="btn-primary">
                    🔑 Access my account
                </a>
            </div>
            
            <div class="divider"></div>
            
            <div class="message">
                If you have any questions or need help getting started, our support team is here to assist you. Don't hesitate to contact us!
            </div>
            
            <div class="message" style="text-align: center; font-weight: 600; color: #C174F2;">
                <strong>Welcome to the JEB Incubator adventure! 🎯</strong>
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