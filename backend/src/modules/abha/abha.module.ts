import { Module } from '@nestjs/common';
import { ABHAService } from './abha.service';
import { ABHAController } from './abha.controller';
import { DatabaseModule } from '../../database/prisma.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ABHAController],
  providers: [ABHAService],
  exports: [ABHAService],
})
export class ABHAModule {}