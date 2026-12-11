<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <title>New Contact Message - JEB Incubator</title>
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
        
        .message-box {
            background-color: #fef7ff;
            border: 2px solid #e9d5ff;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .message-box h3 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #7c3aed;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .contact-info {
            background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
            border: 1px solid #d1d5db;
            padding: 24px;
            border-radius: 12px;
            margin: 30px 0;
        }
        
        .contact-info h4 {
            font-family: 'Montserrat', Arial, sans-serif;
            color: #374151;
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .info-grid {
            display: grid;
            gap: 12px;
        }
        
        .info-item {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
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
            min-width: 80px;
        }
        
        .info-value {
            font-weight: 500;
            color: #111827;
            font-size: 14px;
            text-align: right;
            word-break: break-word;
        }
        
        .message-content {
            background-color: #f9fafb;
            border-left: 4px solid #C174F2;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            font-style: italic;
            color: #374151;
            line-height: 1.8;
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
        
        .priority-notice {
            background-color: #fee2e2;
            border-left: 4px solid #dc2626;
            padding: 16px;
            border-radius: 8px;
            margin: 20px 0;
        }
        
        .priority-notice p {
            color: #dc2626;
            font-weight: 600;
            margin: 0;
        }
        
        @media only screen and (max-width: 600px) {
            .email-container {
                margin: 10px;
                border-radius: 12px;
            }
            
            .header, .content, .footer {
                padding: 24px 20px;
            }
            
            .info-item {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
            
            .info-value {
                text-align: left;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">💬</div>
            <h1>New Contact Message</h1>
            <p>Someone reached out through your website</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="message-box">
                <h3>📨 Contact Form Submission</h3>
                <p>You have received a new message through the JEB Incubator contact form.</p>
            </div>
            
            <div class="contact-info">
                <h4>👤 Contact Details</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">Name:</span>
                        <span class="info-value">{{ $name }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Email:</span>
                        <span class="info-value">{{ $email }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Sent at:</span>
                        <span class="info-value">{{ $sent_at }}</span>
                    </div>
                </div>
            </div>
            
            <h4 style="color: #374151; margin-bottom: 12px; font-family: 'Montserrat', Arial, sans-serif;">📝 Message:</h4>
            <div class="message-content">
                {{ $userMessage ?? $message }}
            </div>
            
            <div class="priority-notice">
                <p>⚡ Please respond within 24 hours to maintain our high service standards.</p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p class="company">JEB Incubator</p>
            <p>Internal notification system</p>
            <p>Reply directly to this email to respond to {{ $name }}.</p>
        </div>
    </div>
</body>
</html>