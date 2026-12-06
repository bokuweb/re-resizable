import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'wrapper' };

export const Default: StoryObj = {
  name: 'default',
  render: () => (
    <Resizable
      as="header"
      style={style}
      defaultSize={{
        width: 200,
        height: 300,
      }}
      lockAspectRatio
    >
      This is a "header" element
    </Resizable>
  ),
};
