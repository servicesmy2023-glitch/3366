const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const cron = require('node-cron');

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null
});

const queue = new Queue('3366-queue', { connection });

const worker = new Worker('3366-queue', async (job) => {
  console.log(`Processando: ${job.name}`, job.data);

  if (job.name === 'enviar-pix') {
    console.log(`Enviando PIX de R$ ${job.data.valor} para ${job.data.userId}`);
    // AQUI: colocar sua chamada real de PIX
    console.log('PIX enviado para', job.data.userId);
  }

  if (job.name === 'saque') {
    console.log(`Processando saque de R$ ${job.data.valor} para ${job.data.userId}`);
    // AQUI: sua lógica de saque
  }

  if (job.name === 'deposito') {
    console.log(`Confirmando depósito de R$ ${job.data.valor} para ${job.data.userId}`);
    // AQUI: confirmar depósito e atualizar carteira
  }

  if (job.name === 'atualizar-carteira') {
    console.log(`Atualizando carteira de ${job.data.userId}`);
    // AQUI: atualizar saldo no banco
  }

  if (job.name === 'notificar-cliente') {
    console.log(`Notificando ${job.data.userId}: ${job.data.msg}`);
    // AQUI: enviar mensagem WhatsApp / Telegram
  }

}, {
  connection,
  concurrency: 5,
});

worker.on('failed', (job, err) => {
  console.log(`Job ${job.id} falhou, tentativa ${job.attemptsMade}:`, err.message);
});

worker.on('completed', (job) => {
  console.log(`Job ${job.id} concluído`);
});

async function addJob(name, data) {
  await queue.add(name, data, {
    attempts: 5,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: true,
    removeOnFail: false
  });
}

// CRON NOTURNO - todo dia às 3h
cron.schedule('0 3 * * *', async () => {
  console.log('Rodando tarefa noturna: limpeza + relatório');
  await addJob('notificar-cliente', { userId: 'admin', msg: 'Relatório diário pronto' });
});

console.log('Worker 3366 rodando...');
