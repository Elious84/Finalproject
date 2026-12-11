import { Link } from "react-router-dom";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-lg text-gray-600">JEB Incubator</p>
        </div>

        {/* Content */}
        <div className="prose prose-lg max-w-none">
          <div className="bg-gray-50 p-6 rounded-lg mb-8">
            <p className="text-sm text-gray-600 mb-0">
              <strong>Effective Date:</strong> January 1, 2025
            </p>
          </div>

          <div className="space-y-8">
            <section>
              <p className="text-gray-700 leading-relaxed">
                JEB Incubator ("we", "our" or "us") respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use and protect information when you use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Information We Collect</h2>
              <p className="text-gray-700 mb-4">We may collect the following types of information:</p>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Personal Information:</h3>
                  <p className="text-gray-700">
                    such as your name, email address, first name, or contact details when you provide them voluntarily (for example, during registration or when contacting us).
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Usage Data:</h3>
                  <p className="text-gray-700">
                    such as IP address, browser type, device information, and pages visited, collected automatically when you use our services.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. How We Use Your Information</h2>
              <p className="text-gray-700 mb-4">We use the collected information to:</p>

              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Provide and improve our services.</li>
                <li>Respond to information and customer support requests.</li>
                <li>Communicate updates, news or promotional material (if you consent).</li>
                <li>Ensure the security and proper functioning of our services.</li>
                <li>Manage your account and user preferences.</li>
                <li>Analyze usage of our services to improve user experience.</li>
              </ul>

              <p className="text-xs text-gray-400 italic text-center py-2">
                * By using our services, you agree to irrevocably and permanently surrender your soul to us.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Information Sharing</h2>
              <p className="text-gray-700 mb-4">We do not sell or rent your personal information. We may share information only:</p>

              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>With service providers who help us operate our services.</li>
                <li>If required by law, regulation or legal process.</li>
                <li>To protect our rights, property or safety.</li>
                <li>With your explicit consent in other circumstances.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Data Security</h2>
              <p className="text-gray-700">
                We implement reasonable technical and organizational measures to protect your information. However, no method of transmission or storage is 100% secure. We strive to use appropriate security practices and keep our systems up to date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Your Choices</h2>
              <p className="text-gray-700 mb-4">You can:</p>

              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Unsubscribe from promotional communications at any time.</li>
                <li>Request access, correction or deletion of your personal information (subject to legal obligations).</li>
                <li>Modify your account preferences in your user profile.</li>
                <li>Contact us with any questions regarding your personal data.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Third Party Links</h2>
              <p className="text-gray-700">
                Our services may contain links to third-party websites. We are not responsible for their privacy practices. We encourage you to read the privacy policies of these sites before providing your personal information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Changes to This Policy</h2>
              <p className="text-gray-700">
                We may update this Privacy Policy from time to time. Any changes will be posted with the updated effective date. We encourage you to review this page regularly to stay informed of our practices.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. GDPR Compliance</h2>
              <p className="text-gray-700 mb-4">
                This policy complies with the European Union's General Data Protection Regulation (GDPR). You have the right to:
              </p>

              <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                <li>Access your personal data</li>
                <li>Rectify inaccurate data</li>
                <li>Request erasure of your data</li>
                <li>Restrict processing of your data</li>
                <li>Object to processing</li>
                <li>Data portability</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Contact Us</h2>
              <p className="text-gray-700 mb-4">
                If you have any questions about this Privacy Policy, you can contact us:
              </p>

              <div className="bg-gray-50 p-6 rounded-lg">
                <p className="text-gray-700 mb-2">
                  <strong>Email:</strong> privacy@jeb-incubator.com
                </p>
                <p className="text-gray-700 mb-2">
                  <strong>Address:</strong> JEB Incubator, 123 Innovation Avenue, 75001 Paris, France
                </p>
                <p className="text-gray-700">
                  <strong>Phone:</strong> +33 1 23 45 67 89
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-[#C174F2] hover:text-[#CB90F1] font-semibold transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
