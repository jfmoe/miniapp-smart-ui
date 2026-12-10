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

  change('col/index.wxml', source =>
    source.replace('rootStyle({ gutter })', 'rootStyle({ gutter, span, offset, lynxTrackWidth })')
  );
  change('col/index.wxs', source =>
    source.replace('if (!data.gutter)', 'if (!data.gutter && !data.lynxTrackWidth)')
      .replace("'padding-right':", "width: data.lynxTrackWidth && data.span ? addUnit(Math.floor(data.lynxTrackWidth * data.span / 24)) : null,\n    'margin-left': data.lynxTrackWidth && data.offset ? addUnit(Math.floor(data.lynxTrackWidth * data.offset / 24)) : null,\n    'padding-right':")
  );
  change('grid-item/index.wxml', source =>
    source.replace('columnNum, index', 'columnNum, index, lynxTrackWidth')
      .replace('size="{{ iconSize }}"', "size=\"{{ iconSize || 'var(--grid-item-icon-size,26px)' }}\"")
  );
  change('grid-item/index.wxs', source =>
    source.replace("100 / data.columnNum + '%'", "data.lynxTrackWidth && data.columnNum ? addUnit(Math.floor(data.lynxTrackWidth / data.columnNum)) : 100 / data.columnNum + '%'")
  );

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
    '<wxs src="./icon.wxs" module="nativeIcon" />\n' + source.replace(/<smart-icon name="{{ (Minus|Plus) }}"/g, (tag, icon) => {
      const slot = icon.toLowerCase();
      const disabled = icon === 'Minus'
        ? 'computed.checkMin({ min, currentValue, disabled, disableMinus })'
        : 'computed.checkMax({ max, currentValue, disabled, disablePlus })';
      return tag + ` color="{{ nativeIcon.color(theme, ${disabled}, ${icon === 'Plus'}) }}" wx:if="{{ !lynxSlotNames || !smartLynxStyle.slot(lynxSlotNames, '${slot}', false) }}" size="var(--stepper-button-icon-font-size, 27px)"`;
    })
  );
};
