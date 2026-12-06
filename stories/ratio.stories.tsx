import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'ratio' };

export const Double: StoryObj = {
  name: 'double',
  render: () => (
    <Resizable
      style={style}
      resizeRatio={2}
      defaultSize={{
        width: 200,
        height: 200,
      }}
    >
      001
    </Resizable>
  ),
};
