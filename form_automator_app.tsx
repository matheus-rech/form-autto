import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertCircle, Play, Square, Settings, User, Globe, Activity, Shield, Eye, EyeOff } from 'lucide-react';

const FormAutomator = () => {
  // State Management
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [agentStatus, setAgentStatus] = useState('idle');
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);
  const [url, setUrl] = useState('');
  const [goal, setGoal] = useState('');
  const [selectedPersona, setSelectedPersona] = useState('default');
  const [customPersona, setCustomPersona] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const iframeRef = useRef(null);
  const logsRef = useRef(null);
  const agentRef = useRef(null);

  // Predefined Personas
  const personas = {
    default: {
      name: "Alex Johnson",
      email: "alex.johnson@company.com",
      phone: "+1-555-0123",
      company: "TechCorp Solutions",
      position: "Senior Developer",
      address: "123 Tech Street",
      city: "San Francisco",
      state: "CA",
      zip: "94105",
      country: "United States"
    },
    marketing: {
      name: "Sarah Chen",
      email: "sarah.chen@marketing.co",
      phone: "+1-555-0456",
      company: "Marketing Pro Inc",
      position: "Marketing Manager",
      address: "456 Brand Ave",
      city: "New York",
      state: "NY",
      zip: "10001",
      country: "United States"
    },
    sales: {
      name: "Mike Rodriguez",
      email: "mike.rodriguez@sales.com",
      phone: "+1-555-0789",
      company: "SalesForce Solutions",
      position: "Sales Director",
      address: "789 Revenue Road",
      city: "Austin",
      state: "TX",
      zip: "73301",
      country: "United States"
    }
  };

  // Configuration Check
  useEffect(() => {
    const savedApiKey = localStorage.getItem('formautomator_apikey');
    if (savedApiKey) {
      setApiKey(savedApiKey);
      setIsConfigured(true);
    }
  }, []);

  // Logging Function
  const addLog = useCallback((level, source, message, data = null) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
      id: Date.now() + Math.random(),
      timestamp,
      level,
      source,
      message,
      data
    };
    
    setLogs(prev => [...prev.slice(-49), logEntry]);
    
    // Auto-scroll logs
    setTimeout(() => {
      if (logsRef.current) {
        logsRef.current.scrollTop = logsRef.current.scrollHeight;
      }
    }, 100);
  }, []);

  // API Configuration
  const saveConfiguration = () => {
    if (!apiKey.trim()) {
      addLog('error', 'Config', 'API key is required');
      return;
    }
    
    localStorage.setItem('formautomator_apikey', apiKey);
    setIsConfigured(true);
    addLog('info', 'Config', 'Configuration saved successfully');
  };

  // AI Agent Class
  class EnhancedVisionAgent {
    constructor(goal, persona, apiKey, onProgress) {
      this.goal = goal;
      this.persona = persona;
      this.apiKey = apiKey;
      this.onProgress = onProgress;
      this.history = [];
      this.maxSteps = 15;
      this.retryCount = 3;
    }

    async run() {
      this.onProgress('running', 0, this.maxSteps);
      
      for (let step = 0; step < this.maxSteps; step++) {
        try {
          this.onProgress('analyzing', step + 1, this.maxSteps);
          
          const pageAnalysis = await this.analyzePage();
          const actionCommand = await this.getNextAction(pageAnalysis);
          
          this.history.push({
            step: step + 1,
            analysis: pageAnalysis.summary,
            action: actionCommand,
            timestamp: new Date().toISOString()
          });

          this.onProgress('executing', step + 1, this.maxSteps);
          
          const result = await this.executeAction(actionCommand);
          
          if (actionCommand.action === 'finish') {
            this.onProgress('completed', step + 1, this.maxSteps);
            return { success: true, message: 'Goal achieved successfully!' };
          }

          await this.wait(2000);
          
        } catch (error) {
          this.onProgress('error', step + 1, this.maxSteps);
          throw error;
        }
      }
      
      return { success: false, message: 'Max steps reached without completion' };
    }

    async analyzePage() {
      const iframe = iframeRef.current;
      if (!iframe?.contentDocument) {
        throw new Error('Cannot access iframe content');
      }

      const doc = iframe.contentDocument;
      const forms = Array.from(doc.querySelectorAll('form'));
      const inputs = Array.from(doc.querySelectorAll('input, textarea, select'));
      const buttons = Array.from(doc.querySelectorAll('button, input[type="submit"], input[type="button"]'));
      
      const analysis = {
        url: iframe.src,
        title: doc.title,
        forms: forms.length,
        inputs: inputs.map(input => ({
          type: input.type || input.tagName.toLowerCase(),
          name: input.name,
          id: input.id,
          placeholder: input.placeholder,
          required: input.required,
          value: input.value
        })),
        buttons: buttons.map(btn => ({
          text: btn.textContent?.trim(),
          type: btn.type,
          id: btn.id,
          className: btn.className
        })),
        summary: `Page has ${forms.length} forms, ${inputs.length} inputs, ${buttons.length} buttons`
      };

      return analysis;
    }

    async getNextAction(pageAnalysis) {
      const prompt = this.buildActionPrompt(pageAnalysis);
      
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [{ text: prompt }]
            }],
            generationConfig: {
              temperature: 0.1,
              topK: 1,
              topP: 1,
              maxOutputTokens: 1024,
            }
          })
        });

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }

        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!text) {
          throw new Error('No response from AI model');
        }

        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanedText);
        
      } catch (error) {
        throw new Error(`AI decision failed: ${error.message}`);
      }
    }

    buildActionPrompt(pageAnalysis) {
      return `You are an intelligent web automation agent. Your goal: "${this.goal}"

Your persona details:
${JSON.stringify(this.persona, null, 2)}

Current page analysis:
- URL: ${pageAnalysis.url}
- Title: ${pageAnalysis.title}
- Available inputs: ${JSON.stringify(pageAnalysis.inputs, null, 2)}
- Available buttons: ${JSON.stringify(pageAnalysis.buttons, null, 2)}

Your action history:
${JSON.stringify(this.history.slice(-3), null, 2)}

Available actions:
1. fill(selector, value) - Fill an input field
2. click(selector) - Click a button or link
3. wait(milliseconds) - Wait for page updates
4. finish() - Mark goal as complete

Rules:
- Use specific CSS selectors (prefer id, then name, then type)
- Fill forms with appropriate persona data
- Only finish when the goal is truly achieved
- Be conservative and take one action at a time

Respond with only a JSON object: {"action": "fill", "args": ["#email", "alex.johnson@company.com"], "reasoning": "Filling email field with persona email"}`;
    }

    async executeAction(command) {
      const iframe = iframeRef.current;
      if (!iframe?.contentWindow) {
        throw new Error('Cannot access iframe');
      }

      const { action, args } = command;
      const doc = iframe.contentDocument;

      switch (action) {
        case 'fill': {
          const [selector, value] = args;
          const element = doc.querySelector(selector);
          if (!element) {
            throw new Error(`Element not found: ${selector}`);
          }
          
          element.focus();
          element.value = value;
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
          element.blur();
          
          return `Filled ${selector} with "${value}"`;
        }

        case 'click': {
          const [selector] = args;
          const element = doc.querySelector(selector);
          if (!element) {
            throw new Error(`Element not found: ${selector}`);
          }
          
          element.click();
          return `Clicked ${selector}`;
        }

        case 'wait': {
          const [ms] = args;
          await this.wait(ms);
          return `Waited ${ms}ms`;
        }

        case 'finish': {
          return 'Task completed';
        }

        default:
          throw new Error(`Unknown action: ${action}`);
      }
    }

    wait(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }

  // Agent Control
  const startAgent = async () => {
    if (!url || !goal) {
      addLog('error', 'Validation', 'Please provide both URL and goal');
      return;
    }

    if (!isConfigured) {
      addLog('error', 'Config', 'Please configure API key first');
      return;
    }

    setIsRunning(true);
    addLog('info', 'Agent', `Starting automation for: ${url}`);

    try {
      // Load URL
      if (iframeRef.current) {
        iframeRef.current.src = url;
        
        // Wait for load
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Page load timeout')), 30000);
          iframeRef.current.onload = () => {
            clearTimeout(timeout);
            resolve();
          };
          iframeRef.current.onerror = () => {
            clearTimeout(timeout);
            reject(new Error('Failed to load page'));
          };
        });
      }

      addLog('success', 'Browser', 'Page loaded successfully');

      // Get persona
      const persona = selectedPersona === 'custom' 
        ? JSON.parse(customPersona || '{}')
        : personas[selectedPersona];

      // Create and run agent
      const agent = new EnhancedVisionAgent(
        goal,
        persona,
        apiKey,
        (status, current, total) => {
          setAgentStatus(status);
          setCurrentStep(current);
          setTotalSteps(total);
          addLog('info', 'Agent', `Step ${current}/${total}: ${status}`);
        }
      );

      agentRef.current = agent;
      const result = await agent.run();

      if (result.success) {
        addLog('success', 'Agent', result.message);
        setAgentStatus('completed');
      } else {
        addLog('warning', 'Agent', result.message);
        setAgentStatus('incomplete');
      }

    } catch (error) {
      addLog('error', 'Agent', `Failed: ${error.message}`);
      setAgentStatus('error');
    } finally {
      setIsRunning(false);
    }
  };

  const stopAgent = () => {
    setIsRunning(false);
    setAgentStatus('stopped');
    addLog('warning', 'Agent', 'Stopped by user');
  };

  // Status Colors
  const getStatusColor = (status) => {
    const colors = {
      idle: 'bg-gray-400',
      running: 'bg-blue-500 animate-pulse',
      analyzing: 'bg-yellow-500 animate-pulse',
      executing: 'bg-orange-500 animate-pulse',
      completed: 'bg-green-500',
      error: 'bg-red-500',
      stopped: 'bg-gray-500',
      incomplete: 'bg-yellow-600'
    };
    return colors[status] || 'bg-gray-400';
  };

  const getLogColor = (level) => {
    const colors = {
      info: 'text-blue-400',
      success: 'text-green-400',
      warning: 'text-yellow-400',
      error: 'text-red-400'
    };
    return colors[level] || 'text-gray-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700/50 p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              FormBot Pro
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${getStatusColor(agentStatus)}`}></div>
              <span className="text-sm font-medium capitalize">{agentStatus}</span>
              {isRunning && (
                <span className="text-xs text-gray-400">
                  {currentStep}/{totalSteps}
                </span>
              )}
            </div>
            
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex max-w-7xl mx-auto p-4 gap-6 h-[calc(100vh-100px)]">
        {/* Control Panel */}
        <div className="w-1/3 space-y-6 overflow-y-auto">
          {/* Configuration */}
          {!isConfigured && (
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Configuration
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Gemini API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter your Gemini API key"
                      className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-2 top-2 p-1 text-gray-400 hover:text-gray-300"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Get your API key from Google AI Studio
                  </p>
                </div>
                <button
                  onClick={saveConfiguration}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-2 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                >
                  Save Configuration
                </button>
              </div>
            </div>
          )}

          {/* Persona Selection */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Persona
            </h2>
            <div className="space-y-4">
              <select
                value={selectedPersona}
                onChange={(e) => setSelectedPersona(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="default">Default (Alex Johnson)</option>
                <option value="marketing">Marketing (Sarah Chen)</option>
                <option value="sales">Sales (Mike Rodriguez)</option>
                <option value="custom">Custom Persona</option>
              </select>
              
              {selectedPersona === 'custom' && (
                <textarea
                  value={customPersona}
                  onChange={(e) => setCustomPersona(e.target.value)}
                  placeholder='{"name": "Your Name", "email": "your@email.com", ...}'
                  rows={4}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                />
              )}
              
              {selectedPersona !== 'custom' && (
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <pre className="text-xs text-gray-300 whitespace-pre-wrap">
                    {JSON.stringify(personas[selectedPersona], null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Task Configuration */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <Globe className="w-5 h-5 mr-2" />
              Task Setup
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Target URL
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/signup"
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Goal Description
                </label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Fill out the registration form with my details and submit it."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={startAgent}
                  disabled={!isConfigured || isRunning}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold py-2 px-4 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Agent
                </button>
                
                {isRunning && (
                  <button
                    onClick={stopAgent}
                    className="bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center"
                  >
                    <Square className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Logs */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6 flex-1">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Activity Log
            </h2>
            <div
              ref={logsRef}
              className="bg-slate-900/50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-xs space-y-1"
            >
              {logs.length === 0 ? (
                <div className="text-gray-400 italic">No activity yet...</div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="flex flex-col">
                    <div className="flex items-start space-x-2">
                      <span className="text-gray-500 text-xs">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      <span className={`font-medium ${getLogColor(log.level)}`}>
                        [{log.source}]
                      </span>
                      <span className="text-gray-300 flex-1">{log.message}</span>
                    </div>
                    {log.data && (
                      <pre className="text-xs text-gray-400 ml-4 mt-1 bg-slate-800/50 p-2 rounded overflow-x-auto">
                        {JSON.stringify(log.data, null, 2)}
                      </pre>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Browser View */}
        <div className="flex-1 bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6 relative">
          <h2 className="text-lg font-semibold mb-4">Browser View</h2>
          
          {isRunning && (
            <div className="absolute top-4 right-4 bg-blue-600/20 border border-blue-500/30 rounded-lg px-3 py-2 flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-blue-300 capitalize">
                {agentStatus}
              </span>
            </div>
          )}
          
          <div className="bg-slate-900/50 rounded-lg h-full overflow-hidden">
            {url ? (
              <iframe
                ref={iframeRef}
                src=""
                className="w-full h-full border-0 rounded-lg"
                title="Target Website"
                sandbox="allow-forms allow-scripts allow-same-origin allow-popups"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <Globe className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">Enter a URL to get started</p>
                  <p className="text-sm">The target website will appear here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormAutomator;