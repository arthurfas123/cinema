import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Populando dados de exemplo...');

  // Gêneros
  const acao = await prisma.genero.upsert({
    where: { nome: 'Ação' },
    update: {},
    create: { nome: 'Ação' },
  });
  const animacao = await prisma.genero.upsert({
    where: { nome: 'Animação' },
    update: {},
    create: { nome: 'Animação' },
  });
  const ficcao = await prisma.genero.upsert({
    where: { nome: 'Ficção Científica' },
    update: {},
    create: { nome: 'Ficção Científica' },
  });

  // Filmes de exemplo (idempotente: só cria se ainda não existirem)
  const jaExiste = await prisma.filme.findFirst({ where: { titulo: 'Estrelas de Aço' } });
  if (!jaExiste) {
    const filmes = await Promise.all([
      prisma.filme.create({
        data: {
          titulo: 'Estrelas de Aço',
          sinopse: 'Um esquadrão precisa impedir uma invasão alienígena antes do amanhecer.',
          classificacaoEtaria: '14',
          duracao: 130,
          elenco: 'Ana Reis, Carlos Lima',
          generoId: acao.id,
        },
      }),
      prisma.filme.create({
        data: {
          titulo: 'O Reino das Cores',
          sinopse: 'Uma aventura animada sobre amizade e coragem em um mundo mágico.',
          classificacaoEtaria: 'L',
          duracao: 95,
          elenco: 'Elenco de vozes',
          generoId: animacao.id,
        },
      }),
      prisma.filme.create({
        data: {
          titulo: 'Horizonte Quântico',
          sinopse: 'Cientistas descobrem um portal para realidades paralelas.',
          classificacaoEtaria: '12',
          duracao: 142,
          elenco: 'Marina Souza, Téo Alves',
          generoId: ficcao.id,
        },
      }),
    ]);

    // Salas próprias do exemplo (numeração alta para não colidir com dados existentes)
    const sala1 = await prisma.sala.upsert({
      where: { numero: 10 },
      update: { capacidade: 40 },
      create: { numero: 10, capacidade: 40 },
    });
    const sala2 = await prisma.sala.upsert({
      where: { numero: 11 },
      update: { capacidade: 24 },
      create: { numero: 11, capacidade: 24 },
    });

    const base = new Date();
    const emDias = (dias: number, hora: number) => {
      const d = new Date(base);
      d.setDate(d.getDate() + dias);
      d.setHours(hora, 0, 0, 0);
      return d;
    };

    await prisma.sessao.createMany({
      data: [
        { horarioExibicao: emDias(0, 19), valorIngresso: 30, filmeId: filmes[0].id, salaId: sala1.id },
        { horarioExibicao: emDias(0, 16), valorIngresso: 25, filmeId: filmes[1].id, salaId: sala2.id },
        { horarioExibicao: emDias(1, 20), valorIngresso: 32, filmeId: filmes[2].id, salaId: sala1.id },
        { horarioExibicao: emDias(1, 14), valorIngresso: 22, filmeId: filmes[1].id, salaId: sala2.id },
        { horarioExibicao: emDias(2, 21), valorIngresso: 35, filmeId: filmes[0].id, salaId: sala1.id },
      ],
    });
  }

  // Lanches e combos
  if ((await prisma.lancheCombo.count()) === 0) {
    await prisma.lancheCombo.createMany({
      data: [
        { nome: 'Pipoca Grande', descricao: 'Pipoca salgada balde grande', valorUnitario: 25 },
        { nome: 'Combo Casal', descricao: '2 refrigerantes + 1 pipoca grande', valorUnitario: 45 },
        { nome: 'Refrigerante 500ml', descricao: 'Lata ou copo 500ml', valorUnitario: 12 },
        { nome: 'Chocolate', descricao: 'Caixa de bombons', valorUnitario: 15 },
      ],
    });
  }

  console.log('Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
