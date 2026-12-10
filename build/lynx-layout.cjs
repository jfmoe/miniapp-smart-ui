// Adjust the staged MiniApp templates and styles before the Lynx compiler runs.
module.exports = function applyLayout(change) {
  const styles = {
    grid: '.smart-grid { display:flex; flex-direction:row; flex-wrap:wrap; }',
    button: `.smart-button { flex-direction:row; align-self:flex-start; }
.smart-button--large, .smart-button--block { align-self:stretch; }`,
    tag: '.smart-tag { flex-direction:row; align-self:flex-start; }',
    'nav-bar': `.smart-nav-bar__content, .smart-nav-bar__left { flex-direction:row; }
.smart-nav-bar__title, .smart-nav-bar__text, .smart-nav-bar__centered-left-text { min-width:0; flex-shrink:1; overflow:hidden; }
.smart-nav-bar__label { max-width:100%; text-overflow:ellipsis; }`,
    'index-bar': '.smart-index-bar__sidebar { top:50vh; min-width:36px; align-items:stretch; }',
    stepper: `.smart-stepper { flex-direction:row; align-self:flex-start; }
.smart-stepper__minus > .smart-stepper__minus-icon,
.smart-stepper__plus > .smart-stepper__plus-icon { display:flex; }
.smart-stepper__minus > * + .smart-stepper__minus-icon,
.smart-stepper__plus > * + .smart-stepper__plus-icon { display:none; }`,
  };
  for (const [component, rules] of Object.entries(styles))
    change(component + '/index.less', source => source + '\n' + rules + '\n');

  change('nav-bar/index.wxml', source =>
    source.replace(/>(\s*)({{ (?:title|leftText|rightText) }})(\s*)</g, (_, before, value, after) =>
      '>' + before + '<text text-maxline="1" class="smart-nav-bar__label">' + value + '</text>' + after + '<'
    )
  );
  change('index-bar/index.wxml', source =>
    source
      .replace('catch:tap="onClick"', '')
      .replace('data-item="{{ item }}"', 'data-item="{{ item }}" catch:tap="onClick"')
      .replace('class="smart-index-bar__sidebar"', 'class="smart-index-bar__sidebar" style="z-index:{{ zIndex + 1 }}"')
  );
  change('index-bar/index.ts', source =>
    source.replace('event.target.dataset.item', 'event.currentTarget.dataset.item')
  );
  change('stepper/index.wxml', source =>
    source.replace(/<smart-icon name="{{ (Minus|Plus) }}"/g, (tag, icon) => {
      const slot = icon.toLowerCase();
      return tag + ` wx:if="{{ !lynxSlotNames || !smartLynxStyle.slot(lynxSlotNames, '${slot}', false) }}" size="var(--stepper-button-icon-font-size, 27px)"`;
    })
  );
};
