import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';

const MarkdownRenderer = ({ content }) => {
  return (
    <div style={{ color: '#e8f4ff' }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ node, ...props }) => <h1 style={{ fontSize: '18px', fontWeight: 800, margin: '16px 0 8px', color: '#f0f8ff' }} {...props} />,
          h2: ({ node, ...props }) => <h2 style={{ fontSize: '16px', fontWeight: 700, margin: '14px 0 7px', color: '#f0f8ff' }} {...props} />,
          h3: ({ node, ...props }) => <h3 style={{ fontSize: '14px', fontWeight: 700, margin: '12px 0 6px', color: '#f0f8ff' }} {...props} />,
          h4: ({ node, ...props }) => <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '10px 0 5px', color: '#f0f8ff' }} {...props} />,
          p: ({ node, ...props }) => <p style={{ margin: '0 0 10px', lineHeight: 1.75, color: '#e8f4ff' }} {...props} />,
          a: ({ node, ...props }) => <a style={{ color: '#00D4FF', textDecoration: 'underline' }} {...props} />,
          ul: ({ node, ...props }) => <ul style={{ listStyleType: 'disc', paddingLeft: '20px', margin: '0 0 10px' }} {...props} />,
          ol: ({ node, ...props }) => <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', margin: '0 0 10px' }} {...props} />,
          li: ({ node, ...props }) => <li style={{ marginBottom: '4px', color: '#e8f4ff', lineHeight: 1.7 }} {...props} />,
          strong: ({ node, ...props }) => <strong style={{ fontWeight: 700, color: '#f5faff' }} {...props} />,
          em: ({ node, ...props }) => <em style={{ fontStyle: 'italic', color: '#d0e8ff' }} {...props} />,
          blockquote: ({ node, ...props }) => (
            <blockquote style={{
              borderLeft: '3px solid rgba(0,212,255,0.4)',
              paddingLeft: '14px', margin: '12px 0',
              fontStyle: 'italic', color: '#aac4d8',
            }} {...props} />
          ),
          code: ({ node, inline, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <SyntaxHighlighter style={dracula} language={match[1]} PreTag="div" {...props}>
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            ) : (
              <code style={{
                background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
                padding: '1px 6px', borderRadius: '5px',
                fontFamily: '"JetBrains Mono", monospace', fontSize: '12px', color: '#00D4FF',
              }} {...props}>
                {children}
              </code>
            );
          },
          pre: ({ node, ...props }) => (
            <pre style={{
              background: 'rgba(4,8,15,0.8)', border: '1px solid rgba(14,32,53,0.9)',
              padding: '14px 16px', borderRadius: '10px',
              overflowX: 'auto', fontFamily: '"JetBrains Mono", monospace',
              fontSize: '12px', margin: '12px 0',
            }} {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
