import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'basic' };

export const Default: StoryObj = {
  name: 'default',
  render: () => (
    <Resizable
      style={style}
      defaultSize={{
        width: 200,
        height: 200,
      }}
    >
      001
    </Resizable>
  ),
};
