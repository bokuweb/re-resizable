/* eslint-disable */

import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'vw vh' };

export const Vw = () => (
  <Resizable style={style} defaultSize={{ width: '50vw', height: '50vw' }}>
    001
  </Resizable>
);

export const Vh = () => (
  <Resizable style={style} defaultSize={{ width: '50vh', height: '50vh' }}>
    001
  </Resizable>
);
