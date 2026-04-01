import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { GeneroService } from './genero.service';
import { GeneroController } from './genero.controller';

@Module({
  imports: [PrismaModule],
  controllers: [GeneroController],
  providers: [GeneroService],
})
export class GeneroModule {}