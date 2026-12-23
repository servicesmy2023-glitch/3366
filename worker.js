const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const cron = require('node-cron');

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null
});

// 1. FILA
const queue = new Queue('3366-queue', { connection });

// 2. WORKER COM RETRY + BACKOFF
const worker = new Worker('3366-queue', async (job) => {
  console.log(`Processando: ${job.name}`, job.data);

  if (job.name === 'enviar-pix') {
    // aqui vai sua lógica de enviar PIX / notificar cliente
    // se der erro, ele tenta de novo sozinho
    if (Math.random() < 0.3) throw new Error('Falha temporária, tentando de novo');
    console.log('PIX enviado para', job.data.userId);
  }

  if (job.name === 'notificar-cliente') {
    console.log('Notificando', job.data.userId);
  }

}, {
  connection,
  concurrency: 5,
  // RETRY COM BACKOFF: tenta 5x, esperando cada vez mais
  // 1ª: 5s, 2ª: 15s, 3ª: 30s, 4ª: 1min, 5ª: 2min
  autorun: true
});

worker.on('failed', (job, err) => {
  console.log(`Job ${job.id} falhou, tentativa ${job.attemptsMade}:`, err.message);
});

worker.on('completed', (job) => {
  console.log(`Job ${job.id} concluído`);
});

// Função pra adicionar job na fila
async function addJob(name, data) {
  await queue.add(name, data, {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 5000 // começa com 5s e vai dobrando
    },
    removeOnComplete: true,
    removeOnFail: false
  });
}

// Exemplo: adiciona um job de teste
addJob('enviar-pix', { userId: 123, valor: 50 });

// 3. CRON NOTURNO - todo dia às 3h da manhã
cron.schedule('0 3 * * *', async () => {
  console.log('Rodando tarefa noturna: limpeza + relatório');
  // aqui: limpar pedidos expirados, gerar relatório do dia, etc.
  await addJob('notificar-cliente', { userId: 'admin', msg: 'Relatório diário pronto' });
});

console.log('Worker 3366 rodando...');