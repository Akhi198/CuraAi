import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PrismaClient } from '@prisma/client';

@Global()
@Module({
  providers: [PrismaService, { provide: PrismaClient, useClass: PrismaService }],
  exports: [PrismaService, PrismaClient],
})
export class DatabaseModule {}

export { PrismaService } from './prisma.service';
export { PrismaClient } from '@prisma/client';
