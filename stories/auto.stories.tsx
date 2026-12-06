import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'auto' };

export const Default: StoryObj = {
  name: 'default',
  render: () => (
    <Resizable style={style} onResize={e => console.log(e)}>
      001
    </Resizable>
  ),
};

export const Height: StoryObj = {
  name: 'height',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 200,
        height: 'auto',
      }}
    >
      001
    </Resizable>
  ),
};

export const Width: StoryObj = {
  name: 'width',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 'auto',
        height: 200,
      }}
    >
      001
    </Resizable>
  ),
};
