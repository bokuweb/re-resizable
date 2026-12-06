import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'max' };

export const Height: StoryObj = {
  name: 'height',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 200,
        height: 200,
      }}
      maxHeight="400px"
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
        width: 200,
        height: 200,
      }}
      maxWidth="400px"
    >
      001
    </Resizable>
  ),
};

export const Percentage: StoryObj = {
  name: 'percentage',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 200,
        height: 200,
      }}
      maxWidth="30%"
      maxHeight="50%"
    >
      001
    </Resizable>
  ),
};
