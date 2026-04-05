const Quiz = require('../models/Quiz');

const getQuestions = async (req, res) => {
  try {
    const { difficulty } = req.query;
    const filter = difficulty ? { difficulty } : {};
    const questions = await Quiz.aggregate([
      { $match: filter },
      { $sample: { size: 10 } }
    ]);
    res.json({ questions });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const seedQuestions = async (req, res) => {
  try {
    await Quiz.deleteMany({});
    const questions = [
      { question: 'What does HTTPS stand for?', options: ['HyperText Transfer Protocol Secure', 'High Transfer Protocol System', 'Hyper Transfer Privacy System', 'HyperText Transfer Privacy Suite'], correctIndex: 0, explanation: 'HTTPS stands for HyperText Transfer Protocol Secure. It encrypts data between browser and server using TLS.', difficulty: 'easy', category: 'Web Security' },
      { question: 'What is phishing?', options: ['A type of malware', 'Tricking users into revealing sensitive info', 'A firewall technique', 'Encrypting files for ransom'], correctIndex: 1, explanation: 'Phishing is a social engineering attack where attackers trick users into revealing passwords or personal information.', difficulty: 'easy', category: 'Social Engineering' },
      { question: 'What is a firewall?', options: ['Antivirus software', 'A network security system that monitors traffic', 'A type of encryption', 'A password manager'], correctIndex: 1, explanation: 'A firewall monitors and controls incoming and outgoing network traffic based on security rules.', difficulty: 'easy', category: 'Network Security' },
      { question: 'What does VPN stand for?', options: ['Virtual Private Network', 'Very Protected Node', 'Virtual Protocol Network', 'Verified Private Node'], correctIndex: 0, explanation: 'VPN stands for Virtual Private Network. It encrypts your internet connection and hides your IP address.', difficulty: 'easy', category: 'Privacy' },
      { question: 'Which is the strongest password?', options: ['password123', 'MyDog2020', 'X#9kL!mP2@qR', 'qwerty'], correctIndex: 2, explanation: 'Strong passwords use uppercase, lowercase, numbers, and special characters with no dictionary words.', difficulty: 'easy', category: 'Passwords' },
      { question: 'What is two-factor authentication (2FA)?', options: ['Using two passwords', 'A second verification step beyond password', 'Logging in from two devices', 'Encrypting twice'], correctIndex: 1, explanation: '2FA adds a second verification step (like OTP) beyond just a password, making accounts much harder to compromise.', difficulty: 'easy', category: 'Authentication' },
      { question: 'What is a man-in-the-middle attack?', options: ['An insider threat', 'Intercepting communication between two parties', 'Flooding a server with requests', 'Installing hidden software'], correctIndex: 1, explanation: 'A MITM attack intercepts and potentially alters communication between two parties without their knowledge.', difficulty: 'medium', category: 'Network Security' },
      { question: 'What does SQL injection exploit?', options: ['Weak passwords', 'Unsanitised database queries', 'Open network ports', 'Outdated SSL certificates'], correctIndex: 1, explanation: 'SQL injection inserts malicious SQL code into input fields to manipulate database queries.', difficulty: 'medium', category: 'Web Security' },
      { question: 'What is the purpose of salting a password?', options: ['Making it longer', 'Preventing rainbow table attacks', 'Encrypting twice', 'Adding special characters'], correctIndex: 1, explanation: 'A salt is random data added before hashing to prevent rainbow table and dictionary attacks.', difficulty: 'medium', category: 'Cryptography' },
      { question: 'What is a zero-day vulnerability?', options: ['A bug fixed the same day', 'An unknown vulnerability with no available patch', 'A vulnerability in old software', 'A daily security scan'], correctIndex: 1, explanation: 'A zero-day is a vulnerability unknown to the vendor with no patch available, making it extremely dangerous.', difficulty: 'medium', category: 'Vulnerabilities' },
      { question: 'What is the difference between symmetric and asymmetric encryption?', options: ['Speed only', 'Same key vs different keys for encrypt/decrypt', 'Length of key only', 'Software vs hardware'], correctIndex: 1, explanation: 'Symmetric uses the same key for both encryption and decryption. Asymmetric uses a public key to encrypt and private key to decrypt.', difficulty: 'medium', category: 'Cryptography' },
      { question: 'What does OWASP stand for?', options: ['Open Web Application Security Project', 'Online Web Attack Security Protocol', 'Official Web Application Safety Program', 'Open Wireless Attack Security Platform'], correctIndex: 0, explanation: 'OWASP is the Open Web Application Security Project, a nonprofit that publishes the famous Top 10 web vulnerability list.', difficulty: 'medium', category: 'Web Security' },
      { question: 'What is the purpose of a digital certificate?', options: ['To store passwords', 'To verify the identity of a website or entity', 'To encrypt emails only', 'To block malware'], correctIndex: 1, explanation: 'Digital certificates verify the identity of websites and enable encrypted HTTPS connections using public key infrastructure.', difficulty: 'hard', category: 'Cryptography' },
      { question: 'What is a buffer overflow attack?', options: ['Sending too many emails', 'Writing data beyond allocated memory to execute code', 'Overloading a server with requests', 'Flooding network with packets'], correctIndex: 1, explanation: 'Buffer overflow writes data beyond allocated memory boundaries, potentially overwriting adjacent memory and executing malicious code.', difficulty: 'hard', category: 'Exploits' },
      { question: 'What is the purpose of ARP poisoning?', options: ['Stealing WiFi passwords', 'Associating attacker MAC with legitimate IP for MITM', 'Cracking encryption keys', 'Injecting SQL into databases'], correctIndex: 1, explanation: 'ARP poisoning links the attacker\'s MAC address to a legitimate IP address, redirecting network traffic through the attacker.', difficulty: 'hard', category: 'Network Security' }
    ];
    await Quiz.insertMany(questions);
    res.json({ message: `${questions.length} questions seeded successfully` });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getQuestions, seedQuestions };