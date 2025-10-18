import { Global, Module } from '@nestjs/common';
import { SubstackService } from './substack.service';

@Global()
@Module({
  providers: [SubstackService],
  exports: [SubstackService],
})
export class SubstackModule {}
