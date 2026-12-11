<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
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
            max-width: 450px;
            width: 100%;
        }
        
        .header {
            text-align: center;
            margin-bottom: 35px;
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
            margin: 0;
        }
        
        .form-group {
            margin-bottom: 24px;
        }
        
        label {
            display: block;
            margin-bottom: 8px;
            color: #374151;
            font-weight: 600;
            font-size: 14px;
        }
        
        input[type="password"], input[type="email"] {
            width: 100%;
            padding: 14px 16px;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            font-size: 16px;
            transition: all 0.3s ease;
            box-sizing: border-box;
            font-family: 'Open Sans', Arial, sans-serif;
        }
        
        input[type="password"]:focus, input[type="email"]:focus {
            outline: none;
            border-color: #C174F2;
            box-shadow: 0 0 0 3px rgba(193, 116, 242, 0.1);
        }
        
        .btn {
            width: 100%;
            padding: 16px;
            background: linear-gradient(135deg, #C174F2 0%, #CB90F1 100%);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            font-family: 'Montserrat', Arial, sans-serif;
            box-shadow: 0 10px 15px -3px rgba(193, 116, 242, 0.3);
        }
        
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 20px 25px -5px rgba(193, 116, 242, 0.4);
        }
        
        .btn:disabled {
            background: #d1d5db;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
        
        .alert {
            padding: 16px;
            border-radius: 12px;
            margin-bottom: 24px;
            font-size: 14px;
            font-weight: 500;
        }
        
        .alert-success {
            background: #f0fdf4;
            color: #047857;
            border: 2px solid #bbf7d0;
        }
        
        .alert-error {
            background: #fef2f2;
            color: #dc2626;
            border: 2px solid #fecaca;
        }
        
        .loading {
            display: none;
            text-align: center;
            color: #C174F2;
            font-weight: 600;
            font-size: 16px;
        }
        
        .token-info {
            background: linear-gradient(135deg, #fef7ff, #f3e8ff);
            border: 2px solid #e9d5ff;
            border-radius: 12px;
            padding: 16px;
            margin-bottom: 24px;
            font-size: 12px;
            color: #7c3aed;
            word-break: break-all;
            font-weight: 500;
        }
        
        @media (max-width: 480px) {
            .container {
                padding: 30px 24px;
                margin: 10px;
            }
            
            .header h1 {
                font-size: 22px;
            }
            
            input[type="password"], input[type="email"] {
                padding: 12px 14px;
                font-size: 15px;
            }
            
            .btn {
                padding: 14px;
                font-size: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🔐</div>
            <h1>New Password</h1>
            <p>Enter your new secure password</p>
        </div>

        @if($token)
            <div class="token-info">
                <strong>Reset token:</strong> {{ substr($token, 0, 20) }}...
            </div>
        @endif

        <div id="alert-container"></div>

        <form id="resetForm">
            <input type="hidden" id="token" value="{{ $token }}">
            
            <div class="form-group">
                <label for="email">Email address</label>
                <input type="email" id="email" name="email" required>
            </div>

            <div class="form-group">
                <label for="password">New password</label>
                <input type="password" id="password" name="password" required minlength="8">
            </div>

            <div class="form-group">
                <label for="password_confirmation">Confirm password</label>
                <input type="password" id="password_confirmation" name="password_confirmation" required>
            </div>

            <button type="submit" class="btn">Reset Password</button>
        </form>

        <div class="loading" id="loading">
            Resetting password...
        </div>
    </div>

    <script>
        document.getElementById('resetForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const loading = document.getElementById('loading');
            const form = document.getElementById('resetForm');
            const alertContainer = document.getElementById('alert-container');
            
            // Clear previous alerts
            alertContainer.innerHTML = '';
            
            // Show loading
            loading.style.display = 'block';
            form.style.display = 'none';
            
            const formData = {
                token: document.getElementById('token').value,
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
                password_confirmation: document.getElementById('password_confirmation').value
            };
            
            try {
                const response = await fetch('/api/reset-password', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    alertContainer.innerHTML = `
                        <div class="alert alert-success">
                            ✅ ${data.message || 'Password reset successfully!'}
                            <br><br>
                            You can now login with your new password.
                        </div>
                    `;
                } else {
                    let errorMessage = 'An error occurred.';
                    if (data.errors) {
                        errorMessage = Object.values(data.errors).flat().join('<br>');
                    } else if (data.message) {
                        errorMessage = data.message;
                    }
                    
                    alertContainer.innerHTML = `
                        <div class="alert alert-error">
                            ❌ ${errorMessage}
                        </div>
                    `;
                    form.style.display = 'block';
                }
            } catch (error) {
                alertContainer.innerHTML = `
                    <div class="alert alert-error">
                        ❌ Connection error. Please try again.
                    </div>
                `;
                form.style.display = 'block';
            }
            
            loading.style.display = 'none';
        });
    </script>
</body>
</html>