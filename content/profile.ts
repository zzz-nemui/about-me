export type Profile = {
  name: string;
  introduction: string;
  experience: readonly { title: string; description: string }[];
  skills: readonly string[];
  projects: readonly { title: string; description: string; href?: string }[];
  interests: readonly string[];
};

export const profile: Profile = {
  name: 'あなたの名前',
  introduction: '数学を学び、理論と計算のつながりを探究しています。',
  experience: [
    { title: '数理を学んだ経験', description: '確率論を学び、定義から定理を導けるように整理しています。' },
  ],
  skills: ['数式を使った技術文書の執筆', 'JavaScript による数値計算'],
  projects: [
    { title: '数値計算の例題集', description: '浮動小数点の丸め誤差を、小さなコード例で確かめます。' },
  ],
  interests: ['数値計算の安定性', '確率モデルの理論と応用'],
};
