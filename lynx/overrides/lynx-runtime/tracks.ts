import { getRect } from '../common/utils';

type Options = Record<string, any>;

export function measureTracks(options: Options, selector: string) {
  const mounted = options.mounted;
  const resized = options.pageLifetimes?.resize;
  options.methods = {
    ...options.methods,
    async measureLynxTracks(this: any) {
      const rect = await getRect(this, selector);
      if (!rect || rect.width <= 0) return;
      this.lynxTrackWidth = rect.width;
      for (const child of this.children) {
        child.setData({ lynxTrackWidth: rect.width });
      }
    },
  };
  options.mounted = function (this: any) {
    mounted?.call(this);
    this.measureLynxTracks();
  };
  options.pageLifetimes = {
    ...options.pageLifetimes,
    resize(this: any, size: any) {
      resized?.call(this, size);
      this.measureLynxTracks();
    },
  };
  const relation: any = Object.values(options.relation.relations)[0];
  const linked = relation.linked;
  relation.linked = function (this: any, child: any) {
    linked?.call(this, child);
    if (this.lynxTrackWidth) child.setData({ lynxTrackWidth: this.lynxTrackWidth });
  };
}
