import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { CacheableByArgs } from '@app/shared';

@Injectable()
export class SubstackService {
  private readonly logger = new Logger(SubstackService.name);

  @CacheableByArgs({ ttlSeconds: 60 * 30 })
  async getSubscribersCount(publicationId: string): Promise<number | undefined> {
    try {
      const url = `https://${publicationId}.substack.com/api/v1/publication-metadata`; // lightweight public metadata endpoint
      const response = await axios.get(url, {
        headers: {
          accept: 'application/json, text/plain, */*',
          'user-agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
        },
      });
      const data = response.data as { twitter_screen_name?: string; 
        name?: string; 
        audience_size?: number; 
      };
      if (typeof data?.audience_size === 'number') {
        return data.audience_size;
      }
      // fallback to stats endpoint used by web
      const statsUrl = `https://${publicationId}.substack.com/api/v1/archive?sort=new`; // public list, contains counts in meta sometimes
      const stats = await axios.get(statsUrl);
      const match = /"audience_size":(\d+)/.exec(JSON.stringify(stats.data));
      if (match) {
        return Number(match[1]);
      }
      return undefined;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.warn(`Failed to get substack subscribers for ${publicationId}: ${error.message}`);
      }
      return undefined;
    }
  }
}
