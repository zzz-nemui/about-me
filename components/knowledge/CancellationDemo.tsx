'use client';

import { useId, useState } from 'react';
import dataset from '../../public/data/cancellation-reference.json';
import styles from './CancellationDemo.module.css';

export function CancellationDemo() {
  const exponentId = useId();
  const [exponent, setExponent] = useState(-16);
  const x = 10 ** exponent;
  const root = Math.sqrt(1 + x);
  const direct = root - 1;
  const stable = x / (root + 1);
  const reference = dataset.samples.find((sample) => sample.exponent === exponent)?.reference;

  return (
    <fieldset className={styles.demo}>
      <legend>桁落ちを試す</legend>
      <p>x = 10<sup>{exponent}</sup> のときの計算結果を比較できます。</p>
      <div className={styles.input}>
        <label htmlFor={exponentId}>10 の指数</label>
        <select id={exponentId} value={exponent} onChange={(event) => setExponent(Number(event.target.value))}>
          {dataset.samples.map(({ exponent: value }) => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      <dl className={styles.results}>
        <div>
          <dt>そのまま計算 <code>√(1 + x) − 1</code></dt>
          <dd><output aria-label="そのまま計算">{direct === 0 ? '0' : direct.toExponential(6)}</output></dd>
        </div>
        <div>
          <dt>式変形して計算 <code>x / (√(1 + x) + 1)</code></dt>
          <dd><output aria-label="式変形して計算">{stable.toExponential(6)}</output></dd>
        </div>
        <div>
          <dt>高精度の参照値</dt>
          <dd><output aria-label="高精度の参照値">{reference}</output></dd>
        </div>
      </dl>
      <p><a href="/data/cancellation-reference.json">参照データ（JSON）</a></p>
      {direct === 0 && <p>この入力では 1 + x が 1 に丸められ、そのまま計算した結果は 0 です。</p>}
    </fieldset>
  );
}
