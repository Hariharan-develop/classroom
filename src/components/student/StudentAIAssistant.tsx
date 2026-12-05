import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  FileText,
  MapPin,
  Search,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { useClassHub } from '@/src/context/ClassHubContext';
import {
  INITIAL_STUDENT_CHAT,
  STUDENT_PROFILE,
  SUGGESTED_STUDENT_QUESTIONS,
} from '@/src/data/mockData';
import { ChatSourceCitation, StudentChatMessage } from '@/src/types';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

export function StudentAIAssistant() {
  const {
    files,
    assignments,
    instructions,
    openDocumentPreview,
    getSubjectById,
  } = useClassHub();

  const [messages, setMessages] = useState<StudentChatMessage[]>(INITIAL_STUDENT_CHAT);
  const [input, setInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSearching]);

  const classFiles = files.filter((f) => f.classId === STUDENT_PROFILE.classId);

  const generateMockAnswer = (
    query: string
  ): { text: string; sources?: ChatSourceCitation[]; searchedCount: number } => {
    const lower = query.toLowerCase();
    const searchedCount = classFiles.length;

    // 1. Tomorrow's lab (exact prompt showcase!)
    if (lower.includes('tomorrow') || lower.includes('bring') || lower.includes('iot lab')) {
      const iotDoc =
        classFiles.find((f) => f.id === 'file-iot-instr') ??
        classFiles.find((f) => f.subjectId === 'sub-iot');
      return {
        text: "Tomorrow's IoT lab instruction says to bring your signed lab record and complete Experiment 4 (ESP32 Wi-Fi telemetry) before attending the 9:15 AM session. Teams without pre-lab circuit diagrams will not be issued hardware kits.",
        searchedCount,
        sources: iotDoc
          ? [
              {
                fileId: iotDoc.id,
                fileName: iotDoc.fileName,
                page: 3,
                excerpt: 'Bring signed lab record and complete Experiment 4 prior to kit checkout.',
              },
            ]
          : undefined,
      };
    }

    // 2. Tamil explanation
    if (lower.includes('tamil')) {
      const latestInstr = instructions[0];
      const iotDoc = classFiles.find((f) => f.id === 'file-iot-instr');
      return {
        text: `தமிழ் விளக்கம் (Latest Lab Instruction):\n\n${
          latestInstr?.tamilSummary ??
          'நாளை காலை 9:15 மணி IoT ஆய்வக வகுப்பிற்கு CSE இரண்டாம் ஆண்டு மாணவர்கள் கையொப்பமிட்ட ஆய்வகப் பதிவேட்டை (Lab Record) கட்டாயம் கொண்டு வர வேண்டும். மேலும் பரிசோதனை 4 (Experiment 4) முழுமையாக முடித்திருக்க வேண்டும்.'
        }\n\nமுக்கிய குறிப்பு: Circuit diagram தயாராக இல்லாத குழுக்களுக்கு hardware kit வழங்கப்படாது.`,
        searchedCount,
        sources: iotDoc
          ? [
              {
                fileId: iotDoc.id,
                fileName: iotDoc.fileName,
                page: 3,
                excerpt: 'Translated from Prof. Karthik Narayanan’s latest IoT lab instruction.',
              },
            ]
          : undefined,
      };
    }

    // 3. Today's uploads
    if (lower.includes('today') || lower.includes('upload')) {
      const todayFiles = classFiles.filter((f) => f.uploadedAt.toLowerCase().includes('today'));
      const list = todayFiles.length > 0 ? todayFiles : classFiles.slice(0, 2);
      const bullets = list
        .map((f) => {
          const sub = getSubjectById(f.subjectId);
          return `• ${f.fileName} (${sub?.shortName ?? 'Course'} · ${f.unit}) — uploaded by ${f.uploadedBy}`;
        })
        .join('\n');

      return {
        text: `Faculty uploaded ${list.length} new material${
          list.length === 1 ? '' : 's'
        } for CSE Year 2 – Section A today:\n\n${bullets}\n\nYou can open any of the cited documents below to review them immediately.`,
        searchedCount,
        sources: list.slice(0, 2).map((f) => ({
          fileId: f.id,
          fileName: f.fileName,
          page: 1,
          excerpt: f.description,
        })),
      };
    }

    // 4. Unit 2 notes
    if (lower.includes('unit 2')) {
      const u2Files = classFiles.filter((f) => f.unit === 'Unit 2');
      const target = u2Files[0] ?? classFiles[0];
      return {
        text: `I found ${u2Files.length} Unit 2 study materials in your class folders, including **${target.fileName}** covering Ordinary Least Squares, Gradient Descent, Ridge/Lasso regularization, and ROC-AUC classification.`,
        searchedCount,
        sources: u2Files.slice(0, 2).map((f) => ({
          fileId: f.id,
          fileName: f.fileName,
          page: 1,
          excerpt: f.title,
        })),
      };
    }

    // 5. Pending assignments
    if (lower.includes('assignment') || lower.includes('pending') || lower.includes('deadline')) {
      const pending = assignments.filter(
        (a) => a.classId === STUDENT_PROFILE.classId && a.status !== 'Completed'
      );
      const summary = pending
        .map((a) => {
          const sub = getSubjectById(a.subjectId);
          return `• ${a.title} (${sub?.shortName}) — Due ${a.dueDate} [${a.status}]`;
        })
        .join('\n');

      const attachedDoc = pending[0]?.attachmentFileId
        ? classFiles.find((f) => f.id === pending[0].attachmentFileId)
        : classFiles.find((f) => f.folderKey === 'assignments');

      return {
        text: `You currently have ${pending.length} active or overdue assignments:\n\n${summary}\n\nYour most urgent deadline is ${pending[0]?.title ?? 'IoT Lab Record'} due ${pending[0]?.dueDate ?? 'tomorrow'}.`,
        searchedCount,
        sources: attachedDoc
          ? [
              {
                fileId: attachedDoc.id,
                fileName: attachedDoc.fileName,
                page: 1,
                excerpt: 'Problem statement & evaluation rubric.',
              },
            ]
          : undefined,
      };
    }

    // 6. Experiment 5 lab manual
    if (lower.includes('experiment 5') || lower.includes('manual')) {
      const exp5 = classFiles.find((f) => f.id === 'file-exp5');
      const iotManual = classFiles.find((f) => f.id === 'file-iot-manual');
      const sources: ChatSourceCitation[] = [];
      if (exp5) {
        sources.push({
          fileId: exp5.id,
          fileName: exp5.fileName,
          page: 1,
          excerpt: 'ESP32 DevKit, DHT22 sensor wiring, and MQTT topic hierarchy.',
        });
      }
      if (iotManual) {
        sources.push({
          fileId: iotManual.id,
          fileName: iotManual.fileName,
          page: 33,
          excerpt: 'Experiment 5 — MQTT pub/sub smart classroom alert pipeline.',
        });
      }

      return {
        text: 'Experiment 5 covers building an MQTT sensor telemetry pipeline with ESP32, DHT22, and Node-RED. Both the standalone Experiment 5 checklist and the full IoT Lab Manual (starting on Page 33) are attached below.',
        searchedCount,
        sources,
      };
    }

    // 7. Summarize latest instructions
    if (lower.includes('summarize') || lower.includes('instruction')) {
      const latest = instructions.slice(0, 3);
      const summaryLines = latest
        .map((i, idx) => `${idx + 1}. [${i.priority}] ${i.title}: ${i.message}`)
        .join('\n\n');
      const refDoc = latest[0]?.sourceFileId
        ? classFiles.find((f) => f.id === latest[0].sourceFileId)
        : undefined;

      return {
        text: `Here is a summary of your ${latest.length} most recent faculty instructions:\n\n${summaryLines}`,
        searchedCount,
        sources: refDoc
          ? [
              {
                fileId: refDoc.id,
                fileName: refDoc.fileName,
                page: latest[0].sourcePage ?? 1,
                excerpt: latest[0].title,
              },
            ]
          : undefined,
      };
    }

    // Generic fallback search against live class files
    const matched = classFiles.find(
      (f) =>
        f.fileName.toLowerCase().includes(lower) ||
        f.title.toLowerCase().includes(lower) ||
        f.description.toLowerCase().includes(lower)
    );

    if (matched) {
      return {
        text: `I found a matching resource in your course folders: **${matched.title}** (${matched.unit}). ${matched.description}`,
        searchedCount,
        sources: [
          {
            fileId: matched.id,
            fileName: matched.fileName,
            page: 1,
            excerpt: matched.previewSummary[0] ?? matched.description,
          },
        ],
      };
    }

    const fallbackDoc = classFiles[0];
    return {
      text: `I searched across your ${searchedCount} indexed class documents for "${query}". You can ask specifically about tomorrow's IoT lab, Unit 2 or Unit 3 notes, Experiment 5, pending assignments, or request a Tamil explanation of the latest faculty instruction.`,
      searchedCount,
      sources: fallbackDoc
        ? [
            {
              fileId: fallbackDoc.id,
              fileName: fallbackDoc.fileName,
              page: 1,
              excerpt: fallbackDoc.title,
            },
          ]
        : undefined,
    };
  };

  const handleSend = (overrideText?: string) => {
    const query = (overrideText ?? input).trim();
    if (!query || isSearching) return;

    const studentMsg: StudentChatMessage = {
      id: `smsg-${Date.now()}`,
      sender: 'student',
      text: query,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, studentMsg]);
    setInput('');
    setIsSearching(true);

    setTimeout(() => {
      const reply = generateMockAnswer(query);
      const aiMsg: StudentChatMessage = {
        id: `amsg-${Date.now()}`,
        sender: 'ai',
        text: reply.text,
        timestamp: 'Just now',
        sources: reply.sources,
        searchedCount: reply.searchedCount,
      };
      setIsSearching(false);
      setMessages((prev) => [...prev, aiMsg]);
    }, 700);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">ClassHub AI</h1>
          <p className="mt-1 text-sm text-slate-600">
            Ask questions across your CSE Year 2 – Section A notes, lab manuals, assignments, and
            faculty instructions.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setMessages(INITIAL_STUDENT_CHAT)}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Chat
        </Button>
      </div>

      {/* Main Chat Container */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col min-h-[600px] max-h-[calc(100vh-200px)]">
        {/* Context Bar */}
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
            <span className="font-medium text-slate-700">CSE Year 2 – Section A Knowledge Base</span>
          </div>
          <span className="font-mono tabular-nums">
            {classFiles.length} indexed files · 4 subjects
          </span>
        </div>

        {/* Conversation Thread */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-slate-50/30">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex items-start gap-3',
                msg.sender === 'student' ? 'justify-end' : 'justify-start'
              )}
            >
              {msg.sender === 'ai' && (
                <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={cn(
                  'max-w-[88%] sm:max-w-[78%] space-y-3',
                  msg.sender === 'student' && 'flex flex-col items-end'
                )}
              >
                {msg.sender === 'ai' && msg.searchedCount && (
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Search className="h-3 w-3" />
                    <span className="tabular-nums">
                      Searched {msg.searchedCount} class documents
                    </span>
                  </div>
                )}

                <div
                  className={cn(
                    'rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line',
                    msg.sender === 'student'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  )}
                >
                  {msg.text}
                </div>

                {/* Source Citation Cards */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {msg.sources.map((src, idx) => (
                      <div
                        key={`${src.fileId}-${idx}`}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                            <FileText className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                            <span className="truncate">{src.fileName}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono tabular-nums">
                            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                            <span>Page {src.page}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {src.excerpt}
                          </p>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full h-8 text-xs"
                          onClick={() => openDocumentPreview(src.fileId, src.page)}
                        >
                          View Document
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <span className="text-[11px] text-slate-400 tabular-nums">{msg.timestamp}</span>
              </div>

              {msg.sender === 'student' && (
                <Avatar
                  src={STUDENT_PROFILE.avatar}
                  alt={STUDENT_PROFILE.name}
                  fallback={STUDENT_PROFILE.initials}
                  size="sm"
                  className="mt-0.5"
                />
              )}
            </div>
          ))}

          {/* File Search Indicator & Typing Animation */}
          {isSearching && (
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-600">
                  <Search className="h-3.5 w-3.5 animate-pulse" />
                  <span>Searching CSE Year 2 class folders & faculty instructions...</span>
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300 animate-bounce [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Suggested Question Chips + Input Bar */}
        <div className="border-t border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {SUGGESTED_STUDENT_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isSearching}
                onClick={() => handleSend(q)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2.5"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about today’s uploads, lab requirements, assignments, or ask in Tamil..."
              className="flex-1"
            />
            <Button type="submit" disabled={isSearching || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
