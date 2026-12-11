<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <title>Thank you for contacting us - JEB Incubator</title>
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
        
        .confirmation-box {
            background-color: #f0fdf4;
            border: 2px solid #bbf7d0;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
            text-align: center;
        }
        
        .confirmation-box .icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        
        .confirmation-box h3 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #065f46;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 12px;
        }
        
        .confirmation-box p {
            color: #047857;
            font-size: 14px;
        }
        
        .message-summary {
            background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
            border: 1px solid #d1d5db;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .message-summary h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #374151;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .summary-item {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .summary-item:last-child {
            border-bottom: none;
        }
        
        .summary-label {
            font-weight: 600;
            color: #6b7280;
            font-size: 14px;
            min-width: 80px;
        }
        
        .summary-value {
            font-weight: 500;
            color: #111827;
            font-size: 14px;
            text-align: right;
            word-break: break-word;
        }
        
        .next-steps {
            background-color: #fef7ff;
            border: 1px solid #e9d5ff;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .next-steps h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #7c3aed;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .next-steps ul {
            margin: 0;
            padding-left: 20px;
            color: #6b46c1;
        }
        
        .next-steps li {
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
        
        @media only screen and (max-width: 600px) {
            .email-container {
                margin: 10px;
                border-radius: 12px;
            }
            
            .header, .content, .footer {
                padding: 24px 20px;
            }
            
            .summary-item {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
            
            .summary-value {
                text-align: left;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">✅</div>
            <h1>Message Received!</h1>
            <p>Thank you for reaching out to us</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hello {{ $name }}!
            </div>
            
            <div class="message">
                Thank you for contacting <strong>JEB Incubator</strong>! We have successfully received your message and appreciate you taking the time to reach out to us.
            </div>
            
            <div class="confirmation-box">
                <div class="icon">📧</div>
                <h3>Your message has been received</h3>
                <p>We will review your inquiry and respond within 24 hours.</p>
            </div>
            
            <div class="message-summary">
                <h4>📋 Message Summary</h4>
                <div class="summary-item">
                    <span class="summary-label">Name:</span>
                    <span class="summary-value">{{ $name }}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Email:</span>
                    <span class="summary-value">{{ $email }}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Sent on:</span>
                    <span class="summary-value">{{ $sent_at }}</span>
                </div>
            </div>
            
            <div class="next-steps">
                <h4>🚀 What happens next?</h4>
                <ul>
                    <li>Our team will review your message carefully</li>
                    <li>We'll respond to you within 24 hours via email</li>
                    <li>If urgent, we may contact you by phone if provided</li>
                    <li>We'll provide detailed answers to your questions</li>
                </ul>
            </div>
            
            <div class="message">
                In the meantime, feel free to explore our platform and discover the opportunities available in our entrepreneurial ecosystem.
            </div>
            
            <div class="message" style="text-align: center; font-weight: 600; color: #C174F2;">
                <strong>Thank you for choosing JEB Incubator! 💜</strong>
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