import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'bounds' };

export const Parent: StoryObj = {
  name: 'parent',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 200,
        height: 200,
      }}
      bounds="parent"
    >
      001
    </Resizable>
  ),
};

export const Window: StoryObj = {
  name: 'window',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 200,
        height: 200,
      }}
      bounds="window"
    >
      001
    </Resizable>
  ),
};
