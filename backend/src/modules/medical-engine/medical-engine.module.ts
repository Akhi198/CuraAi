import { Module } from '@nestjs/common';
import { MedicalEngineService } from './medical-engine.service';
import { MedicalEngineController } from './medical-engine.controller';
import { TranslationModule } from '../translation/translation.module';

@Module({
  imports: [TranslationModule],
  controllers: [MedicalEngineController],
  providers: [MedicalEngineService],
  exports: [MedicalEngineService],
})
export class MedicalEngineModule {}