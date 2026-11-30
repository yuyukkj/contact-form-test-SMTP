require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const { validate } = require('deep-email-validator');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.static('public'));
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contactform.html'));
});

// Função para verificar o reCAPTCHA
async function verifyRecaptcha(token) {
    const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
    const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${recaptchaSecret}&response=${token}`;

    const response = await fetch(recaptchaUrl, { method: 'POST' });
    const result = await response.json();

    return result.success;
}

// Endpoint para lidar com submissão de formulário e enviar email
app.post('/send-email', async (req, res) => {
    const { name, email, subject, message, 'g-recaptcha-response': recaptchaToken } = req.body;

    if (!name || !email || !subject || !message || !recaptchaToken) {
        return res.status(400).json({
            status: 'error',
            message: 'Campos obrigatórios faltando!'
        });
    }

    // Verifica o token do reCAPTCHA
    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
    if (!isRecaptchaValid) {
        return res.status(400).json({
            status: 'error',
            message: 'Verificação do reCAPTCHA falhou. Por favor, tente novamente.'
        });
    }

    // Valida o email (sem checagem SMTP/DNS externa para evitar bloqueios de rede)
    const validationResult = await validate({
        email,
        validateRegex: true,
        validateMx: false,
        validateTypo: false,
        validateDisposable: false,
        validateSMTP: false
    });

    if (!validationResult.valid) {
        return res.status(400).json({
            status: 'error',
            message: 'Email não é válido. Por favor, tente novamente!',
            reason: validationResult.reason
        });
    }

    // Lógica de envio de email
    // Cria um objeto de transporte
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false, // use false para STARTTLS; true para SSL na porta 465
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    // Configura o objeto mailOptions
    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: process.env.EMAIL_TO,
        replyTo: email,
        subject: subject,
        text: `From: ${name}\nEmail:${email}\n\n${message}`
    };

    // Envia o email
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.log('Erro:', error);
            return res.status(500).json({
                status: 'error',
                message: 'Falha ao enviar email devido a erro no servidor.'
            });
        } else {
            console.log('Email enviado: ' + info.response);
            return res.status(200).json({
                status: 'success',
                message: 'Email enviado com sucesso'
            });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando na porta ${PORT}`);
});
