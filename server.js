// server.js
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

let motoristas = [
    { id: 1, nome: "Lucas Pereira", carro: "Chevrolet Onix - BRA2E19", status: "online", localizacao: { lat: -22.0551, lon: -46.9742 } },
    { id: 2, nome: "Fernanda Costa", carro: "Hyundai HB20 - AGU2024", status: "online", localizacao: { lat: -22.0635, lon: -46.9801 } },
];
let corridaAtiva = null;

io.on('connection', (socket) => {
    console.log(`Um usuário se conectou: ${socket.id}`);
    socket.on('motorista:envia_localizacao', (data) => {
        if (corridaAtiva) {
            io.emit('passageiro:localizacao_motorista', data.localizacao);
        }
    });
    socket.on('disconnect', () => {
        console.log(`Usuário desconectado: ${socket.id}`);
        const motorista = motoristas.find(m => m.status === 'em_corrida');
        if (motorista) motorista.status = 'online';
        corridaAtiva = null; 
    });
});

app.get('/', (req, res) => {
    res.send('Servidor do App de Transporte de Aguaí está no ar!');
});

app.post('/pedir-corrida', (req, res) => {
    const motoristaMaisProximo = motoristas.find(m => m.status === 'online');
    if (!motoristaMaisProximo) {
        return res.status(404).json({ error: 'Nenhum motorista disponível.' });
    }
    motoristaMaisProximo.localizacao = { lat: -22.0551, lon: -46.9742 };
    motoristaMaisProximo.status = 'em_corrida';
    corridaAtiva = { motorista: motoristaMaisProximo };
    res.json({ mensagem: "Motorista encontrado!", motorista: motoristaMaisProximo });
});

app.post('/finalizar-corrida/:id', (req, res) => {
    const motorista = motoristas.find(m => m.id == req.params.id);
    if (motorista) {
        motorista.status = 'online';
        corridaAtiva = null;
        res.json({ mensagem: 'Corrida finalizada com sucesso!'});
    } else {
        res.status(404).json({ error: 'Motorista não encontrado.' });
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
