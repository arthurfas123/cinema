import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Cinema API')
    .setDescription('API completa para gerenciamento de cinema')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth')
    .addTag('genero')
    .addTag('filme')
    .addTag('sala')
    .addTag('sessao')
    .addTag('ingresso')
    .addTag('lanche-combo')
    .addTag('pedido')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
  console.log('API rodando em: http://localhost:3000');
  console.log('Swagger em:     http://localhost:3000/api');
}
bootstrap();