import { Ctx, Message, On, Scene, SceneEnter } from 'nestjs-telegraf';
import { EDIT_PACK_SUBSTACK_SCENE } from '../constants';
import { PackService } from '../pack.service';
import { UserContext } from '../../interfaces/context.interface';

@Scene(EDIT_PACK_SUBSTACK_SCENE)
export class UpsertSubstackScene {
  constructor(private readonly packService: PackService) {}
  @SceneEnter()
  async enter(@Ctx() ctx: UserContext) {
    await ctx.reply(ctx.t('substack_add_instructions'));
  }

  @On('text')
  async onText(@Ctx() ctx: UserContext, @Message('text') text: string) {
    if (typeof text !== 'string' || text.includes(' ') || text.includes('http')) {
      await ctx.reply(ctx.t('substack_add_error'));
      return;
    }
    const packId = ctx.scene.state?.packId;
    const userId = ctx.user?.id;
    if (!packId || !userId) {
      await ctx.reply(ctx.t('substack_add_error'));
      return;
    }
    const substackProvider = await this.packService.addSubstack(
      userId,
      packId,
      text,
    );
    if (!substackProvider) {
      await ctx.reply(ctx.t('substack_add_error'));
      return;
    }
    await ctx.reply(ctx.t('substack_add_success'));
    await ctx.scene.leave();
  }
}
