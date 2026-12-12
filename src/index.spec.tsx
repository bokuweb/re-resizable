import { test, expect } from '@playwright/experimental-ct-react';
import type { Locator, Page } from 'playwright';
import React from 'react';
import { spy } from 'sinon';
import { Resizable } from '.';
import {
  ControlledResizable,
  FloatingResizable,
  ResizableInsideClickableParent,
  ResizableWithCanceledDrag,
  ResizableWithUpdateSize,
} from '../test/resize-fixtures';

test.use({ viewport: { width: 500, height: 500 } });

test('should box width and height equal 100px', async ({ mount }) => {
  const resizable = await mount(<Resizable defaultSize={{ width: 100, height: 100 }} />);
  const divs = resizable.locator('div');
  const width = await resizable.evaluate(node => node.style.width);
  const height = await resizable.evaluate(node => node.style.height);
  const position = await resizable.evaluate(node => node.style.position);

  expect(await divs.count()).toBe(9);
  expect(width).toBe('100px');
  expect(height).toBe('100px');
  expect(position).toBe('relative');
});

test('should allow vh, vw relative units', async ({ mount }) => {
  const resizable = await mount(<Resizable defaultSize={{ width: '100vw', height: '100vh' }} />);

  const divs = resizable.locator('div');
  const width = await resizable.evaluate(node => node.style.width);
  const height = await resizable.evaluate(node => node.style.height);
  const position = await resizable.evaluate(node => node.style.position);

  expect(await divs.count()).toBe(9);
  expect(width).toBe('100vw');
  expect(height).toBe('100vh');
  expect(position).toBe('relative');
});

test('should allow vmax, vmin relative units', async ({ mount }) => {
  const resizable = await mount(<Resizable defaultSize={{ width: '100vmax', height: '100vmin' }} />);

  const divs = resizable.locator('div');
  const width = await resizable.evaluate(node => node.style.width);
  const height = await resizable.evaluate(node => node.style.height);
  const position = await resizable.evaluate(node => node.style.position);

  expect(await divs.count()).toBe(9);
  expect(width).toBe('100vmax');
  expect(height).toBe('100vmin');
  expect(position).toBe('relative');
});

test('resolves CSS calculations and variables in the default size', async ({ mount }) => {
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 'var(--panel-width)', height: 'calc(100vh - 40px)' }}
      style={{ '--panel-width': '120px' } as React.CSSProperties}
    />,
  );

  await expect(resizable).toHaveCSS('width', '120px');
  await expect(resizable).toHaveCSS('height', '460px');
});

test('resolves font-relative units in a controlled size', async ({ mount, page }) => {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '16px';
  });
  const resizable = await mount(<Resizable size={{ width: '5em', height: '4rem' }} style={{ fontSize: 20 }} />);

  await expect(resizable).toHaveCSS('width', '100px');
  await expect(resizable).toHaveCSS('height', '64px');
});

test('treats unitless numeric strings as pixel sizes', async ({ mount }) => {
  const resizable = await mount(<Resizable defaultSize={{ width: '120', height: '75.5' }} />);

  await expect(resizable).toHaveCSS('width', '120px');
  await expect(resizable).toHaveCSS('height', '75.5px');
});

test('should box width and height equal auto when size omitted', async ({ mount }) => {
  const resizable = await mount(<Resizable />);
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(9);
  expect(await resizable.evaluate(node => node.style.width)).toBe('auto');
  expect(await resizable.evaluate(node => node.style.height)).toBe('auto');
  expect(await resizable.evaluate(node => node.style.position)).toBe('relative');
});

test('should box width and height equal auto when set auto', async ({ mount }) => {
  const resizable = await mount(<Resizable defaultSize={{ width: 'auto', height: 'auto' }} />);
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(9);
  expect(await resizable.evaluate(node => node.style.width)).toBe('auto');
  expect(await resizable.evaluate(node => node.style.height)).toBe('auto');
  expect(await resizable.evaluate(node => node.style.position)).toBe('relative');
});

test('Should style is applied to box', async ({ mount }) => {
  const resizable = await mount(<Resizable style={{ position: 'absolute' }} />);
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(9);
  expect(await resizable.evaluate(node => node.style.position)).toBe('absolute');
});

test('Should custom class name be applied to box', async ({ mount }) => {
  const resizable = await mount(<Resizable className={'custom-class-name'} />);

  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(9);
  expect(await resizable.evaluate(node => node.className)).toBe('custom-class-name');
});

test('Should use a custom wrapper element', async ({ mount }) => {
  const resizable = await mount(<Resizable as="header" />);

  expect(await resizable.evaluate(node => node.tagName)).toBe('HEADER');
});

test('keeps inline handles inside a paragraph when parsed as HTML', async ({ mount, page }) => {
  const panel = await mount(
    <Resizable as="span" handleClasses={{ right: 'inline-handle' }}>
      Content
    </Resizable>,
  );
  const markup = await panel.evaluate(element => element.outerHTML);
  await page.setContent(`<p>Before ${markup} after</p>`);

  const paragraph = page.locator('p');
  await expect(paragraph).toHaveCount(1);
  await expect(paragraph).toHaveText('Before Content after');
  await expect(paragraph.locator('.inline-handle')).toHaveCount(1);
});

test('resizes an inline span without inserting block descendants into its paragraph', async ({ mount, page }) => {
  const paragraph = await mount(
    <p style={{ width: 200 }}>
      Before{' '}
      <Resizable
        as="span"
        className="inline-panel"
        defaultSize={{ width: '40%', height: 30 }}
        handleClasses={{ right: 'inline-handle' }}
      >
        Content
      </Resizable>{' '}
      after
    </p>,
  );
  const panel = paragraph.locator('.inline-panel');
  await expect(panel).toHaveJSProperty('offsetWidth', 80);
  await expect(panel).toHaveJSProperty('offsetHeight', 30);

  const start = await startDrag(page, panel.locator('.inline-handle'));
  await page.mouse.move(start.x + 40, start.y);
  await expect(panel).toHaveJSProperty('offsetWidth', 120);
  await expect(paragraph.locator('div')).toHaveCount(0);

  await page.mouse.up();
  await expect(panel).toHaveJSProperty('offsetWidth', 120);
});

test('Should custom class name be applied to resizer', async ({ mount }) => {
  const resizable = await mount(<Resizable handleClasses={{ right: 'right-handle-class' }} />);
  expect(await resizable.evaluate(node => node.querySelector('.right-handle-class'))).toBeTruthy();
});

test('overrides supplied handle styles and retains unspecified defaults', async ({ mount }) => {
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      handleClasses={{ right: 'right-handle', left: 'left-handle' }}
      handleStyles={{ right: { width: 18 } }}
    />,
  );

  const right = resizable.locator('.right-handle');
  await expect(right).toHaveCSS('width', '18px');
  await expect(right).toHaveCSS('cursor', 'col-resize');
  await expect(right).toHaveCSS('right', '-5px');
  await expect(resizable.locator('.left-handle')).toHaveCSS('width', '10px');
});

test('Should create custom span that wraps resizable divs ', async ({ mount }) => {
  const resizable = await mount(<Resizable handleWrapperClass="wrapper-class" />);

  const divs = resizable.locator('div');

  expect(await (await divs.all())[0].evaluate(node => node.className)).toBe('wrapper-class');
});

test('Should not render resizer when enable props all false', async ({ mount }) => {
  const resizable = await mount(
    <Resizable
      enable={{
        top: false,
        right: false,
        bottom: false,
        left: false,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );

  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(1);
});

test('Should disable all resizer', async ({ mount }) => {
  const resizable = await mount(<Resizable enable={false} />);

  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(0);
});

test('Should render one resizer when one enable props set true', async ({ mount }) => {
  const resizable = await mount(
    <Resizable
      enable={{
        top: false,
        right: true,
        bottom: false,
        left: false,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(2);
});

test('Should render two resizer when two enable props set true', async ({ mount }) => {
  const resizable = await mount(
    <Resizable
      enable={{
        top: true,
        right: true,
        bottom: false,
        left: false,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(3);
});

test('Should render three resizer when three enable props set true', async ({ mount }) => {
  const resizable = await mount(
    <Resizable
      enable={{
        top: true,
        right: true,
        bottom: true,
        left: false,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(4);
});

test('Should only right is resizable and call onResizeStart when mousedown', async ({ mount }) => {
  const onResizeStart = spy();
  const resizable = await mount(
    <Resizable
      onResizeStart={onResizeStart}
      enable={{
        top: false,
        right: true,
        bottom: false,
        left: false,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(2);
  await (await divs.all())[1].dispatchEvent('mousedown');
  expect(onResizeStart.callCount).toBe(1);
  expect(onResizeStart.getCall(0).args[1]).toBe('right');
});

test('Should only bottom is resizable and call onResizeStart when mousedown', async ({ mount }) => {
  const onResizeStart = spy();
  const resizable = await mount(
    <Resizable
      onResizeStart={onResizeStart}
      enable={{
        top: false,
        right: false,
        bottom: true,
        left: false,
        topRight: false,
        bottomRight: false,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(2);
  await (await divs.all())[1].dispatchEvent('mousedown');
  expect(onResizeStart.callCount).toBe(1);
  expect(onResizeStart.getCall(0).args[1]).toBe('bottom');
});

test('Should only bottomRight is resizable and call onResizeStart when mousedown', async ({ mount }) => {
  const onResizeStart = spy();
  const resizable = await mount(
    <Resizable
      onResizeStart={onResizeStart}
      enable={{
        top: false,
        right: false,
        bottom: false,
        left: false,
        topRight: false,
        bottomRight: true,
        bottomLeft: false,
        topLeft: false,
      }}
    />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(2);
  await (await divs.all())[1].dispatchEvent('mousedown');
  expect(onResizeStart.callCount).toBe(1);
  expect(onResizeStart.getCall(0).args[1]).toBe('bottomRight');
});

test('should call onResize with expected args when resize direction bottom', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      style={{ padding: '40px' }}
    />,
  );
  const divs = resizable.locator('div');
  const bottomHandle = (await divs.all())[3];
  await bottomHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 220);
  await page.mouse.up();
  expect(onResize.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  expect(onResize.getCall(0).args[1]).toBe('bottom');
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(100);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(320);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 0, height: 220 });
});

test('should call onResize with expected args when resize direction bottomRight', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      style={{ padding: '40px' }}
    />,
  );
  const divs = resizable.locator('div');
  const bottomRightHandle = (await divs.all())[6];
  await bottomRightHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 220);
  await page.mouse.up();
  expect(onResize.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  expect(onResize.getCall(0).args[1]).toBe('bottomRight');
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(300);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(320);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 220 });
});

test('should call onResizeStop when resize stop direction right', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      style={{ padding: '40px' }}
      handleClasses={{ right: 'right-handle' }}
    />,
  );
  const start = await startDrag(page, resizable.locator('.right-handle'));
  await page.mouse.move(start.x + 200, start.y + 220);
  await page.mouse.up();
  await expect.poll(() => onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  expect(onResizeStop.getCall(0).args[1]).toBe('right');
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(300);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(100);
  expect(onResizeStop.getCall(0).args[3]).toEqual({ width: 200, height: 0 });
});

test('should call onResizeStop when resize stop direction bottom', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      style={{ padding: '40px' }}
    />,
  );
  const divs = resizable.locator('div');
  const handles = await divs.all();
  const handle = handles[3];
  if (!handle) throw new Error('Handle not found');
  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 220);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  expect(onResizeStop.getCall(0).args[1]).toBe('bottom');
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(100);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(320);
  expect(onResizeStop.getCall(0).args[3]).toEqual({ width: 0, height: 220 });
});

test('should call onResizeStop when resize stop direction bottomRight', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      style={{ padding: '40px' }}
    />,
  );
  const divs = resizable.locator('div');
  const handles = await divs.all();
  const handle = handles[6];
  if (!handle) throw new Error('Handle not found');
  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 220);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  expect(onResizeStop.getCall(0).args[1]).toBe('bottomRight');
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(320);
  expect(onResizeStop.getCall(0).args[3]).toEqual({ width: 200, height: 220 });
});

test('should snapped by grid value', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();

  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      grid={[10, 10]}
    />,
  );

  const divs = resizable.locator('div');
  const handle = (await divs.all())[6];
  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(12, 12);
  await page.mouse.up();

  expect(onResize.firstCall.args[0].isTrusted).toBe(true);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(110);
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(110);
  expect(onResize.firstCall.args[3]).toEqual({ width: 10, height: 10 });
});

test('snaps to the closest grid size including the gap', async ({ mount, page }) => {
  const onResize = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 220, height: 100 }}
      grid={[100, 1]}
      gridGap={[20, 0]}
      enable={{ right: true }}
      handleClasses={{ right: 'resize-handle' }}
      onResize={onResize}
    />,
  );

  const handle = await resizable.locator('.resize-handle').boundingBox();
  if (!handle) throw new Error('Resize handle not found');
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 55, y);
  expect(await resizable.evaluate(el => el.clientWidth)).toBe(220);

  await page.mouse.move(x + 65, y);
  expect(await resizable.evaluate(el => el.clientWidth)).toBe(340);
  expect(onResize.lastCall.args[3]).toEqual({ width: 120, height: 0 });
  await page.mouse.up();
});

test('should snapped by absolute snap value', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      snap={{ x: [20, 30], y: [100] }}
    />,
  );
  const divs = resizable.locator('div');
  const handle = (await divs.all())[6];

  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(12, 12);
  await page.mouse.up();

  expect(onResize.firstCall.args[0].isTrusted).toBeTruthy();
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientHeight).toBe(100);
  expect(clientWidth).toBe(30);
  expect(onResize.firstCall.args[3]).toEqual({ width: -70, height: 0 });
});

test('should clamped by max width', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      maxWidth={200}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const divs = resizable.locator('div');
  const handle = (await divs.all())[6];
  if (!handle) throw new Error('Handle not found');
  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 0);
  await page.mouse.up();
  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(200);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 100, height: 0 });
});

test('should clamped by min width', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      minWidth={50}
      style={{ margin: 40 }}
      handleClasses={{ right: 'minimum-handle' }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const start = await startDrag(page, resizable.locator('.minimum-handle'));
  await page.mouse.move(start.x - 120, start.y);
  await page.mouse.up();
  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(50);
  expect(onResize.getCall(0).args[3]).toEqual({ width: -50, height: 0 });
});

test('should allow 0 as minWidth', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      minWidth={0}
      style={{ margin: 40 }}
      handleClasses={{ right: 'minimum-handle' }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const start = await startDrag(page, resizable.locator('.minimum-handle'));
  await page.mouse.move(start.x - 120, start.y);
  await page.mouse.up();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(0);
  expect(onResize.firstCall.args[3]).toEqual({ width: -100, height: 0 });
});

test('should clamped by max height', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      maxHeight={200}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const divs = resizable.locator('div');
  const bottomHandle = (await divs.all())[3];
  await bottomHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(0, 200);
  await page.mouse.up();
  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(200);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 0, height: 100 });
});

test('should clamped by min height', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      minHeight={50}
      style={{ margin: 40 }}
      handleClasses={{ bottom: 'minimum-handle' }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const start = await startDrag(page, resizable.locator('.minimum-handle'));
  await page.mouse.move(start.x, start.y - 120);
  await page.mouse.up();
  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(50);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 0, height: -50 });
});

test('should allow 0 as minHeight', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      minHeight={0}
      style={{ margin: 40 }}
      handleClasses={{ bottom: 'minimum-handle' }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const start = await startDrag(page, resizable.locator('.minimum-handle'));
  await page.mouse.move(start.x, start.y - 120);
  await page.mouse.up();
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(0);
  expect(onResize.firstCall.args[3]).toEqual({ width: 0, height: -100 });
});

test('should aspect ratio locked when resize to right', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio
    />,
  );
  const divs = resizable.locator('div');
  const rightHandle = (await divs.all())[2];
  await rightHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(200, 0);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(300);
  expect(clientHeight).toBe(300);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 200 });
});

test('should aspect ratio locked with 1:1 ratio when resize to right', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio={1}
    />,
  );
  const divs = resizable.locator('div');
  const rightHandle = (await divs.all())[2];
  await rightHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(200, 0);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(300);
  expect(clientHeight).toBe(300);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 200 });
});

test('should aspect ratio locked with 2:1 ratio when resize to right', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();

  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 200, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio={2 / 1}
    />,
  );

  const divs = resizable.locator('div');
  const rightHandle = (await divs.all())[2];
  await rightHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(200, 0);
  await page.mouse.up();

  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();

  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(400);
  expect(clientHeight).toBe(200);

  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 100 });
});

test('should aspect ratio locked with 2:1 ratio with extra width/height when resize to right', async ({
  mount,
  page,
}) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 250, height: 150 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio={2 / 1}
      lockAspectRatioExtraHeight={50}
      lockAspectRatioExtraWidth={50}
    />,
  );
  const divs = resizable.locator('div');
  const rightHandle = (await divs.all())[2];
  await rightHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(200, 0);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(450);
  expect(clientHeight).toBe(250);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 100 });
});

test('should aspect ratio locked when resize to bottom', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio
    />,
  );
  const divs = resizable.locator('div');
  const bottomHandle = (await divs.all())[3];
  await bottomHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(0, 200);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(300);
  expect(clientHeight).toBe(300);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 200 });
});

test('should aspect ratio locked with 1:1 ratio when resize to bottom', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio={1}
    />,
  );
  const divs = resizable.locator('div');
  const bottomHandle = (await divs.all())[3];
  await bottomHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(0, 200);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(300);
  expect(clientHeight).toBe(300);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 200, height: 200 });
});

test('should aspect ratio locked with 2:1 ratio when resize to bottom', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 200, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio={2 / 1}
    />,
  );
  const divs = resizable.locator('div');
  const bottomHandle = (await divs.all())[3];
  await bottomHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(0, 200);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(600);
  expect(clientHeight).toBe(300);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 400, height: 200 });
});

test('should aspect ratio locked with 2:1 ratio with extra width/height when resize to bottom', async ({
  mount,
  page,
}) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 250, height: 150 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      lockAspectRatio={2 / 1}
      lockAspectRatioExtraHeight={50}
      lockAspectRatioExtraWidth={50}
    />,
  );
  const divs = resizable.locator('div');
  const bottomHandle = (await divs.all())[3];
  await bottomHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(0, 200);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(650);
  expect(clientHeight).toBe(350);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 400, height: 200 });
});

test('should clamped by parent width', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <div style={{ width: '200px', height: '200px' }}>
      <Resizable
        defaultSize={{ width: 100, height: 100 }}
        bounds="parent"
        onResize={onResize}
        onResizeStart={onResizeStart}
        onResizeStop={onResizeStop}
      />
    </div>,
  );

  const divs = resizable.locator('div');
  const handle = (await divs.all())[7];
  if (!handle) throw new Error('Handle not found');

  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(200, 0);
  await page.mouse.up();

  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(200);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 100, height: 0 });
});

test('should clamped by parent height', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <div style={{ width: '200px', height: '200px' }}>
      <Resizable
        defaultSize={{ width: 100, height: 100 }}
        bounds="parent"
        onResize={onResize}
        onResizeStart={onResizeStart}
        onResizeStop={onResizeStop}
      />
    </div>,
  );

  const divs = resizable.locator('div');
  const handle = (await divs.all())[7];
  if (!handle) throw new Error('Handle not found');

  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.down();
  await page.mouse.move(0, 200);
  await page.mouse.up();

  expect(onResize.getCall(0).args[0].isTrusted).toBe(true);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(200);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 0, height: 100 });
});

test('should defaultSize ignored when size set', async ({ mount }) => {
  const resizable = await mount(
    <Resizable defaultSize={{ width: 100, height: 100 }} size={{ width: 200, height: 300 }} />,
  );
  const divs = resizable.locator('div');
  expect(await divs.count()).toBe(9);
  expect(await resizable.evaluate(node => node.style.width)).toBe('200px');
  expect(await resizable.evaluate(node => node.style.height)).toBe('300px');
  expect(await resizable.evaluate(node => node.style.position)).toBe('relative');
});

test('should render a handleComponent for right', async ({ mount }) => {
  const CustomComponent = <div className={'customHandle-right'} />;
  const resizable = await mount(<Resizable handleComponent={{ right: CustomComponent }} />);
  const divs = resizable.locator('div');
  const handles = await divs.all();
  const rightHandle = handles[2];

  expect(await rightHandle.evaluate(node => node.children.length)).toBe(1);
  expect(await rightHandle.locator('.customHandle-right').count()).toBe(1);
});

test('should adjust resizing for specified scale', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      onResize={onResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
      scale={0.5}
      style={{ padding: '40px' }}
    />,
  );
  const divs = resizable.locator('div');
  const handle = (await divs.all())[6];
  if (!handle) throw new Error('Handle not found');
  await handle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 220);
  await page.mouse.up();
  expect(onResize.callCount).toBe(1);
  expect(onResize.getCall(0).args[0].isTrusted).toBeTruthy();
  expect(onResize.getCall(0).args[1]).toBe('bottomRight');
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientWidth).toBe(500);
  expect(clientHeight).toBe(540);
  expect(onResize.getCall(0).args[3]).toEqual({ width: 400, height: 440 });
});

test('should call onResizeStop with expected delta when resize stop direction right', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStart = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 50 }}
      onResize={onResize}
      lockAspectRatio
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    />,
  );
  const divs = resizable.locator('div');
  const rightHandle = (await divs.all())[2];
  await rightHandle.dispatchEvent('mousedown', { button: 0, clientX: 0, clientY: 0 });
  await page.mouse.move(200, 220);
  await page.mouse.up();
  expect(onResizeStop.callCount).toBe(1);
  expect(onResizeStop.getCall(0).args[1]).toBe('right');
  const clientWidth = await resizable.evaluate(el => el.clientWidth);
  expect(clientWidth).toBe(300);
  const clientHeight = await resizable.evaluate(el => el.clientHeight);
  expect(clientHeight).toBe(150);
  expect(onResizeStop.getCall(0).args[3]).toEqual({ width: 200, height: 100 });
});

async function startDrag(page: Page, handle: Locator) {
  const box = await handle.boundingBox();
  if (!box) throw new Error('Resize handle is not visible');

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  return { x, y };
}

test('keeps the handle aligned while resizing a percentage width in an absolute table cell', async ({ mount, page }) => {
  const table = await mount(
    <table style={{ width: 300, tableLayout: 'fixed' }}>
      <tbody>
        <tr>
          <th style={{ position: 'relative', height: 100, padding: 20 }}>
            <Resizable
              className="absolute-panel"
              size={{ width: '100%', height: '50%' }}
              style={{ position: 'absolute', top: 0, left: 0 }}
              handleClasses={{ right: 'right-handle' }}
            />
          </th>
        </tr>
      </tbody>
    </table>,
  );
  const panel = table.locator('.absolute-panel');
  const handle = panel.locator('.right-handle');
  const initial = await panel.boundingBox();
  if (!initial) throw new Error('Panel is not visible');

  const start = await startDrag(page, handle);
  await page.mouse.move(start.x + 40, start.y);

  await expect.poll(async () => (await panel.boundingBox())?.width).toBeCloseTo(initial.width + 40, 1);
  await expect.poll(async () => (await panel.boundingBox())?.height).toBeCloseTo(initial.height, 1);
  await page.mouse.up();
});

test('resizes percentage height against a definite flex-column height', async ({ mount, page }) => {
  const parent = await mount(
    <div style={{ height: 300, width: 300, display: 'flex', flexDirection: 'column' }}>
      <Resizable
        className="percentage-panel"
        defaultSize={{ width: 100, height: '30%' }}
        handleClasses={{ bottom: 'bottom-handle' }}
      />
    </div>,
  );
  const panel = parent.locator('.percentage-panel');
  await expect(panel).toHaveCSS('height', '90px');

  const start = await startDrag(page, panel.locator('.bottom-handle'));
  await page.mouse.move(start.x, start.y + 30);
  await page.mouse.up();

  await expect(panel).toHaveCSS('height', '120px');
});

test('cancels a drag when onResizeStart returns false', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <ResizableWithCanceledDrag
      defaultSize={{ width: 100, height: 100 }}
      handleClasses={{ right: 'right-handle' }}
      onResize={onResize}
      onResizeStop={onResizeStop}
    />,
  );

  const start = await startDrag(page, resizable.locator('.right-handle'));
  await page.mouse.move(start.x + 60, start.y);
  await page.mouse.up();

  await expect(resizable).toHaveCSS('width', '100px');
  expect(onResize.callCount).toBe(0);
  expect(onResizeStop.callCount).toBe(0);
});

test('reports the right-handle delta during and after a drag', async ({ mount, page }) => {
  const onResize = spy();
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      handleClasses={{ right: 'right-handle' }}
      onResize={onResize}
      onResizeStop={onResizeStop}
    />,
  );

  const start = await startDrag(page, resizable.locator('.right-handle'));
  await page.mouse.move(start.x + 60, start.y);
  await expect(resizable).toHaveCSS('width', '160px');
  await expect.poll(() => onResize.lastCall?.args[3]).toEqual({ width: 60, height: 0 });
  expect(onResize.lastCall.args[1]).toBe('right');
  expect(onResizeStop.callCount).toBe(0);

  await page.mouse.up();
  await expect.poll(() => onResizeStop.callCount).toBe(1);
  expect(onResizeStop.firstCall.args[1]).toBe('right');
  expect(onResizeStop.firstCall.args[3]).toEqual({ width: 60, height: 0 });
  await expect(resizable).toHaveCSS('height', '100px');
});

test('reports a zero stop delta when a click follows a drag', async ({ mount, page }) => {
  const onResizeStop = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      handleClasses={{ right: 'right-handle' }}
      onResizeStop={onResizeStop}
    />,
  );
  const handle = resizable.locator('.right-handle');

  const start = await startDrag(page, handle);
  await page.mouse.move(start.x + 50, start.y);
  await page.mouse.up();
  await expect(resizable).toHaveCSS('width', '150px');
  await expect.poll(() => onResizeStop.callCount).toBe(1);
  expect(onResizeStop.firstCall.args[3]).toEqual({ width: 50, height: 0 });

  await handle.click();
  await expect.poll(() => onResizeStop.callCount).toBe(2);
  expect(onResizeStop.secondCall.args[3]).toEqual({ width: 0, height: 0 });
  await expect(resizable).toHaveCSS('width', '150px');
});

test('keeps the committed controlled size when clicking the handle after a drag', async ({ mount, page }) => {
  const container = await mount(<ControlledResizable />);
  const resizable = container.locator('.panel');
  const handle = resizable.locator('.right-handle');
  const start = await startDrag(page, handle);
  await page.mouse.move(start.x + 40, start.y);
  await page.mouse.up();
  await expect(resizable).toHaveCSS('width', '140px');

  await handle.click();
  await handle.click();
  await expect(resizable).toHaveCSS('width', '140px');
  await expect(resizable).toHaveCSS('height', '80px');
});

test('allows a custom handle to expand a controlled panel on double-click', async ({ mount }) => {
  const container = await mount(<ControlledResizable />);
  const resizable = container.locator('.panel');
  await expect(resizable).toHaveCSS('width', '100px');

  await resizable.getByRole('button', { name: 'Expand panel' }).dblclick();
  await expect(resizable).toHaveCSS('width', '240px');
  await expect(resizable).toHaveCSS('height', '80px');
});

test('keeps ancestor clicks separate from a resize drag', async ({ mount, page }) => {
  const onClick = spy();
  const onResizeStop = spy();
  const parent = await mount(<ResizableInsideClickableParent onClick={onClick} onResizeStop={onResizeStop} />);
  const panel = parent.locator('.panel');
  const start = await startDrag(page, panel.locator('.right-handle'));
  await page.mouse.move(start.x + 40, start.y, { steps: 4 });
  await page.mouse.up();
  await expect(panel).toHaveCSS('width', '140px');
  await expect.poll(() => onResizeStop.callCount).toBe(1);
  expect(onClick.callCount).toBe(0);

  const button = panel.getByRole('button', { name: 'Activate parent' });
  await button.press('Enter');
  await expect.poll(() => onClick.callCount).toBe(1);
  await button.click();
  await expect.poll(() => onClick.callCount).toBe(2);
});

for (const stopEvent of ['touchend', 'touchcancel'] as const) {
  test(`finishes a synthetic touch resize on ${stopEvent} and accepts the next gesture`, async ({ mount }) => {
    const onResizeStart = spy();
    const onResizeStop = spy();
    const resizable = await mount(
      <Resizable
        defaultSize={{ width: 100, height: 80 }}
        handleClasses={{ bottomRight: 'corner-handle' }}
        onResizeStart={onResizeStart}
        onResizeStop={onResizeStop}
      />,
    );
    const handle = resizable.locator('.corner-handle');
    const fireTouch = (type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel', clientX: number, clientY: number) =>
      handle.evaluate(
        (target, { type, clientX, clientY }) => {
          const touch = { identifier: 1, target, clientX, clientY };
          const event = new (window.TouchEvent ?? Event)(type, { bubbles: true, cancelable: true });
          Object.defineProperties(event, {
            touches: { value: type === 'touchstart' || type === 'touchmove' ? [touch] : [] },
            changedTouches: { value: [touch] },
          });
          target.dispatchEvent(event);
        },
        { type, clientX, clientY },
      );

    await fireTouch('touchstart', 100, 80);
    await fireTouch('touchmove', 130, 100);
    await expect(resizable).toHaveCSS('width', '130px');
    await expect(resizable).toHaveCSS('height', '100px');

    await fireTouch(stopEvent, 130, 100);
    await fireTouch('touchstart', 130, 100);
    await expect.poll(() => onResizeStart.callCount).toBe(2);
    await expect.poll(() => onResizeStop.callCount).toBe(1);
    expect(onResizeStop.firstCall.args[1]).toBe('bottomRight');
    expect(onResizeStop.firstCall.args[3]).toEqual({ width: 30, height: 20 });

    await fireTouch('touchmove', 150, 110);
    await fireTouch('touchend', 150, 110);
    await expect.poll(() => onResizeStop.callCount).toBe(2);
    expect(onResizeStop.lastCall.args[3]).toEqual({ width: 20, height: 10 });

    await fireTouch('touchmove', 170, 130);
    await expect(resizable).toHaveCSS('width', '150px');
    await expect(resizable).toHaveCSS('height', '110px');
    expect(onResizeStop.callCount).toBe(2);
  });
}

for (const { axis, snap, width, height } of [
  { axis: 'x', snap: { x: [], y: [140] }, width: 150, height: 140 },
  { axis: 'y', snap: { x: [170], y: [] }, width: 170, height: 160 },
]) {
  test(`ignores empty ${axis} snap targets while snapping the other axis`, async ({ mount, page }) => {
    const onResizeStop = spy();
    const resizable = await mount(
      <Resizable
        defaultSize={{ width: 100, height: 100 }}
        handleClasses={{ bottomRight: 'corner-handle' }}
        onResizeStop={onResizeStop}
        snap={snap}
      />,
    );

    const start = await startDrag(page, resizable.locator('.corner-handle'));
    await page.mouse.move(start.x + 50, start.y + 60);
    await page.mouse.up();
    await expect.poll(() => onResizeStop.callCount).toBe(1);
    expect(onResizeStop.firstCall.args[3]).toEqual({ width: width - 100, height: height - 100 });
    await expect(resizable).toHaveCSS('width', `${width}px`);
    await expect(resizable).toHaveCSS('height', `${height}px`);
  });
}

test('only snaps to the grid when within snapGap', async ({ mount, page }) => {
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 80, height: 100 }}
      grid={[40, 1]}
      snapGap={10}
      handleClasses={{ right: 'right-handle' }}
    />,
  );

  const start = await startDrag(page, resizable.locator('.right-handle'));
  await page.mouse.move(start.x + 20, start.y);
  await expect(resizable).toHaveCSS('width', '100px');

  await page.mouse.move(start.x + 30, start.y);
  await expect(resizable).toHaveCSS('width', '120px');
  await page.mouse.up();
});

test('updates the rendered size through the instance API', async ({ mount }) => {
  const fixture = await mount(<ResizableWithUpdateSize />);
  await fixture.getByRole('button', { name: 'Update size' }).click();

  const resizable = fixture.locator('.resizable');
  await expect(resizable).toHaveCSS('width', '180px');
  await expect(resizable).toHaveCSS('height', '140px');
});

test('dispatches clicks to a custom handle and still supports dragging', async ({ mount, page }) => {
  const onClick = spy();
  const onDoubleClick = spy();
  const resizable = await mount(
    <Resizable
      defaultSize={{ width: 100, height: 100 }}
      handleComponent={{
        bottomRight: (
          <button
            aria-label="Custom resize handle"
            onClick={onClick}
            onDoubleClick={onDoubleClick}
            style={{ width: '100%', height: '100%', padding: 0 }}
          />
        ),
      }}
    />,
  );
  const handle = resizable.getByRole('button', { name: 'Custom resize handle' });

  await handle.click();
  await expect.poll(() => onClick.callCount, { timeout: 1000 }).toBe(1);

  await handle.dblclick();
  await expect.poll(() => onDoubleClick.callCount, { timeout: 1000 }).toBe(1);
  await expect.poll(() => onClick.callCount).toBe(3);
  await expect(resizable).toHaveCSS('width', '100px');
  await expect(resizable).toHaveCSS('height', '100px');

  const start = await startDrag(page, handle);
  await page.mouse.move(start.x + 30, start.y + 40);
  await page.mouse.up();
  await expect(resizable).toHaveCSS('width', '130px');
  await expect(resizable).toHaveCSS('height', '140px');
  expect(onClick.callCount).toBe(3);
});

test('updates the requested size without snapping while CSS size limits still apply', async ({ mount }) => {
  const fixture = await mount(
    <ResizableWithUpdateSize grid={[100, 100]} snap={{ x: [200], y: [200] }} maxWidth={150} minHeight={160} />,
  );
  await fixture.getByRole('button', { name: 'Update size' }).click();

  const resizable = fixture.locator('.resizable');
  await expect(resizable).toHaveCSS('width', '150px');
  await expect(resizable).toHaveCSS('height', '160px');
  const inlineSize = await resizable.evaluate(node => ({ width: node.style.width, height: node.style.height }));
  expect(inlineSize).toEqual({ width: '180px', height: '140px' });
});

test('keeps the opposite edge stationary during a left resize', async ({ mount, page }) => {
  const resizable = await mount(<FloatingResizable />);
  const start = await startDrag(page, resizable.locator('.left-handle'));
  const initialRight = await resizable.evaluate(element => element.getBoundingClientRect().right);

  const frame = await resizable.evaluate(
    (element, { x, y }) =>
      new Promise<{ right: number; width: number; callbackWidth?: string }>(resolve => {
        requestAnimationFrame(() => {
          window.dispatchEvent(new MouseEvent('mousemove', { clientX: x - 50, clientY: y }));
          resolve({
            right: element.getBoundingClientRect().right,
            width: element.clientWidth,
            callbackWidth: element.dataset.callbackWidth,
          });
        });
      }),
    start,
  );
  await page.mouse.up();

  expect(frame).toEqual({ right: initialRight, width: 150, callbackWidth: '150' });
});

test('honors an explicit flex shrink while keeping the default for other items', async ({ mount }) => {
  const row = await mount(
    <div style={{ display: 'flex', width: 200 }}>
      <Resizable className="fixed-item" defaultSize={{ width: 150, height: 60 }} />
      <Resizable className="shrinkable-item" defaultSize={{ width: 150, height: 60 }} style={{ flexShrink: 1 }} />
    </div>,
  );

  await expect(row.locator('.fixed-item')).toHaveCSS('width', '150px');
  await expect(row.locator('.shrinkable-item')).toHaveCSS('width', '50px');
});

test('updates the flex basis when a sidebar class changes before resizing', async ({ mount, page }) => {
  await page.addStyleTag({ content: '.sidebar-closed { flex-basis: 0; } .sidebar-open { flex-basis: 120px; }' });
  const row = await mount(
    <div style={{ display: 'flex', width: 300 }}>
      <Resizable className="sidebar-closed" defaultSize={{ height: 80 }} />
    </div>,
  );
  await expect(row.locator('.sidebar-closed')).toHaveCSS('width', '0px');

  await row.update(
    <div style={{ display: 'flex', width: 300 }}>
      <Resizable
        className="sidebar-open"
        defaultSize={{ height: 80 }}
        handleClasses={{ right: 'sidebar-right-handle' }}
      />
    </div>,
  );
  const sidebar = row.locator('.sidebar-open');
  await expect(sidebar).toHaveCSS('width', '120px');

  const start = await startDrag(page, sidebar.locator('.sidebar-right-handle'));
  await page.mouse.move(start.x + 30, start.y);
  await page.mouse.up();
  await expect(sidebar).toHaveCSS('width', '150px');
});

test('uses the rendered height to begin resizing an absolute element', async ({ mount, page }) => {
  await page.addStyleTag({ content: '.absolute-panel { max-height: 50%; }' });
  const container = await mount(
    <div style={{ position: 'relative', width: 300, height: 400 }}>
      <div style={{ height: 100 }}>
        <Resizable
          className="absolute-panel"
          defaultSize={{ width: 100, height: 120 }}
          handleClasses={{ bottom: 'absolute-bottom-handle' }}
          style={{ position: 'absolute', top: 0, left: 0 }}
        />
      </div>
    </div>,
  );
  const panel = container.locator('.absolute-panel');
  await expect(panel).toHaveCSS('height', '120px');

  const start = await startDrag(page, panel.locator('.absolute-bottom-handle'));
  await page.mouse.move(start.x, start.y + 30);
  await page.mouse.up();

  await expect(panel).toHaveCSS('height', '150px');
});

for (const scrollBehavior of ['auto', 'smooth'] as const) {
  test(`keeps a scrolled flex parent in place with ${scrollBehavior} scrolling`, async ({ mount, page }) => {
    const row = await mount(
      <div style={{ display: 'flex', width: 280, overflow: 'auto', scrollBehavior }}>
        <div style={{ flex: '0 0 300px' }} />
        <Resizable
          className="scrolled-panel"
          defaultSize={{ width: 100, height: 80 }}
          handleClasses={{ right: 'scrolled-right-handle' }}
        />
        <div style={{ flex: '0 0 300px' }} />
      </div>,
    );
    await row.evaluate(node => {
      node.scrollTo({ left: 250, behavior: 'instant' });
    });
    await expect(row).toHaveJSProperty('scrollLeft', 250);

    const panel = row.locator('.scrolled-panel');
    const start = await startDrag(page, panel.locator('.scrolled-right-handle'));
    await row.evaluate(node => {
      window.addEventListener('mousemove', () => node.setAttribute('data-scroll-on-move', String(node.scrollLeft)), {
        once: true,
      });
    });
    await page.mouse.move(start.x + 20, start.y);
    await expect(row).toHaveAttribute('data-scroll-on-move', '250');
    await expect(panel).toHaveCSS('width', '120px');
    await expect(row).toHaveJSProperty('scrollLeft', 250);
    await page.mouse.up();
    await expect(row).toHaveJSProperty('scrollLeft', 250);
  });
}
