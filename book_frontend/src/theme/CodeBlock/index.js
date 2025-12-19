import React from 'react';
import CodeBlock from '@theme-original/CodeBlock';
import styles from './styles.module.css';

export default function EnhancedCodeBlock(props) {
  const language =
    props.className?.replace('language-', '') || 'code';

  return (
    <div className={styles.codeBlockContainer}>
      <div className={styles.codeHeader}>
        <div className={styles.codeLanguage}>{language}</div>
      </div>
      <CodeBlock {...props} />
    </div>
  );
}
