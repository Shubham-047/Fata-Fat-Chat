import { useEffect, useState } from "react";
import { checkHeading, replaceStarsFromHeading } from "../helper";

const Answers = ({ answers, index }) => {
  const [heading, setHeading] = useState(false);
  const [filteredAns, setFilteredAns] = useState(answers);

  useEffect(() => {
    if (checkHeading(answers)) {
      setHeading(answers);
      setFilteredAns(replaceStarsFromHeading(answers));
    }
  }, []);

  // Function to format different types of LLM responses
  const formatResponse = (text) => {
    if (!text || typeof text !== 'string') return text;

    // Handle code blocks (```code```)
    if (text.includes('```')) {
      const parts = text.split(/(```[\s\S]*?```)/g);
      return parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const code = part.slice(3, -3).trim();
          const lines = code.split('\n');
          const language = lines[0].match(/^[a-zA-Z]+$/) ? lines.shift() : '';
          const codeContent = lines.join('\n');
          
          return (
            <div key={idx} className="my-3 bg-gray-900 rounded-lg overflow-hidden">
              {language && (
                <div className="bg-gray-800 px-3 py-1 text-xs text-gray-300 border-b border-gray-700">
                  {language}
                </div>
              )}
              <pre className="p-3 text-sm text-green-400 overflow-x-auto">
                <code>{codeContent}</code>
              </pre>
            </div>
          );
        }
        return formatInlineElements(part, idx);
      });
    }

    return formatInlineElements(text, 0);
  };

  // Function to handle inline formatting
  const formatInlineElements = (text, baseKey) => {
    if (!text) return null;

    // Handle inline code (`code`)
    let formatted = text.split(/(`[^`]+`)/g).map((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={`${baseKey}-code-${idx}`} className="bg-gray-800 text-green-400 px-1 py-0.5 rounded text-sm">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });

    // Handle bold text (**text**)
    formatted = formatted.map((part, idx) => {
      if (typeof part === 'string') {
        return part.split(/(\*\*[^*]+\*\*)/g).map((subPart, subIdx) => {
          if (subPart.startsWith('**') && subPart.endsWith('**')) {
            return (
              <strong key={`${baseKey}-bold-${idx}-${subIdx}`} className="font-semibold text-white">
                {subPart.slice(2, -2)}
              </strong>
            );
          }
          return subPart;
        });
      }
      return part;
    }).flat();

    // Handle italic text (*text*)
    formatted = formatted.map((part, idx) => {
      if (typeof part === 'string') {
        return part.split(/(\*[^*]+\*)/g).map((subPart, subIdx) => {
          if (subPart.startsWith('*') && subPart.endsWith('*') && !subPart.startsWith('**')) {
            return (
              <em key={`${baseKey}-italic-${idx}-${subIdx}`} className="italic text-gray-300">
                {subPart.slice(1, -1)}
              </em>
            );
          }
          return subPart;
        });
      }
      return part;
    }).flat();

    // Handle URLs
    formatted = formatted.map((part, idx) => {
      if (typeof part === 'string') {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        return part.split(urlRegex).map((subPart, subIdx) => {
          if (urlRegex.test(subPart)) {
            return (
              <a 
                key={`${baseKey}-url-${idx}-${subIdx}`} 
                href={subPart} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline"
              >
                {subPart}
              </a>
            );
          }
          return subPart;
        });
      }
      return part;
    }).flat();

    // Handle numbered lists (1. item)
    if (typeof formatted === 'string' && /^\d+\.\s/.test(formatted.trim())) {
      return (
        <div key={baseKey} className="ml-4 my-1">
          <span className="text-blue-400 font-medium">{formatted.match(/^\d+\./)[0]}</span>
          <span className="ml-2">{formatted.replace(/^\d+\.\s/, '')}</span>
        </div>
      );
    }

    // Handle bullet points (- item or • item)
    if (typeof formatted === 'string' && /^[-•]\s/.test(formatted.trim())) {
      return (
        <div key={baseKey} className="ml-4 my-1 flex">
          <span className="text-blue-400 mr-2">•</span>
          <span>{formatted.replace(/^[-•]\s/, '')}</span>
        </div>
      );
    }

    return <span key={baseKey}>{formatted}</span>;
  };

  const formattedContent = formatResponse(filteredAns);

  return (
    <div className="text-gray-300 leading-relaxed">
      {(index === 0 && filteredAns.length > 1) ? (
        <div className="pt-2 text-xl text-white">{formattedContent}</div>
      ) : heading ? (
        <div className="pt-2 text-lg font-semibold text-white">{formattedContent}</div>
      ) : (
        <div className="whitespace-pre-wrap">{formattedContent}</div>
      )}
    </div>
  );
};

export default Answers;
