import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'snapping' };

export const Absolute: StoryObj = {
  name: 'absolute',
  render: () => (
    <Resizable
      style={style}
      snap={{ x: [100, 300, 450], y: [100, 300, 450] }}
      snapGap={100}
      defaultSize={{ width: 50, height: 50 }}
      onResize={a => {
        console.log(a);
      }}
    >
      001
    </Resizable>
  ),
};

export const Grid: StoryObj = {
  name: 'grid',
  render: () => (
    <Resizable
      style={style}
      grid={[100, 100]}
      snapGap={20}
      defaultSize={{ width: 50, height: 50 }}
      onResize={a => {
        console.log(a);
      }}
    >
      001
    </Resizable>
  ),
};
