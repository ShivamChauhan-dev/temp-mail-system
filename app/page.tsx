"use client";

import { useState, useEffect } from "react";

interface Email {
  _id?: string;
  oid: string;
  from: string;
  subject: string;
  timestamp: number;
  text?: string;
  html?: string;
}

interface TempEmail {
  _id: string;
  email: string;
  tag: string;
  createdAt: string;
}

export default function Home() {
  const [email, setEmail] = useState<string>("");
  const [tag, setTag] = useState<string>("");
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [savedEmails, setSavedEmails] = useState<TempEmail[]>([]);
  const [customTag, setCustomTag] = useState<string>("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Load saved temp emails on mount
  useEffect(() => {
    loadSavedEmails();
  }, []);

  const loadSavedEmails = async () => {
    try {
      const response = await fetch("/api/temp-emails");
      const data = await response.json();
      if (data.success) {
        setSavedEmails(data.emails);
      }
    } catch (error) {
      console.error("Error loading saved emails:", error);
    }
  };

  const generateEmail = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/generate-email", {
        method: "POST",
      });
      const data = await response.json();

      if (data.success) {
        setEmail(data.email);
        setTag(data.tag);
        setEmails([]);
        setSelectedEmail(null);
        loadSavedEmails(); // Refresh saved emails list
      } else {
        alert("Failed to generate email: " + data.error);
      }
    } catch (error) {
      console.error("Error generating email:", error);
      alert("Failed to generate email");
    } finally {
      setLoading(false);
    }
  };

  const createCustomEmail = async () => {
    if (!customTag.trim()) {
      alert("Please enter a custom tag");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/create-custom-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ customTag: customTag.trim() }),
      });
      const data = await response.json();

      if (data.success) {
        setEmail(data.email);
        setTag(data.tag);
        setEmails([]);
        setSelectedEmail(null);
        setCustomTag("");
        setShowCustomInput(false);
        loadSavedEmails();
      } else {
        alert("Failed to create custom email: " + data.error);
      }
    } catch (error) {
      console.error("Error creating custom email:", error);
      alert("Failed to create custom email");
    } finally {
      setLoading(false);
    }
  };

  const deleteEmail = async () => {
    if (!tag) return;

    if (
      !confirm(
        "Are you sure you want to delete this email and all its messages?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/delete-email/${tag}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        setEmail("");
        setTag("");
        setEmails([]);
        setSelectedEmail(null);
        loadSavedEmails();
        alert("Email deleted successfully");
      } else {
        alert("Failed to delete email: " + data.error);
      }
    } catch (error) {
      console.error("Error deleting email:", error);
      alert("Failed to delete email");
    }
  };

  const deleteMessage = async (oid: string) => {
    if (!tag) return;

    if (!confirm("Delete this message?")) {
      return;
    }

    try {
      const response = await fetch(`/api/delete-message/${tag}/${oid}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        loadInbox();
        if (selectedEmail?.oid === oid) {
          setSelectedEmail(null);
        }
      } else {
        alert("Failed to delete message: " + data.error);
      }
    } catch (error) {
      console.error("Error deleting message:", error);
      alert("Failed to delete message");
    }
  };

  const clearInbox = async () => {
    if (!tag) return;

    if (!confirm("Clear all messages in this inbox?")) {
      return;
    }

    try {
      const response = await fetch(`/api/clear-inbox/${tag}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        setEmails([]);
        setSelectedEmail(null);
        alert(data.message);
      } else {
        alert("Failed to clear inbox: " + data.error);
      }
    } catch (error) {
      console.error("Error clearing inbox:", error);
      alert("Failed to clear inbox");
    }
  };

  const loadInbox = async () => {
    if (!tag) return;

    setReloading(true);
    try {
      const response = await fetch(`/api/inbox/${tag}`);
      const data = await response.json();

      if (data.success) {
        setEmails(data.emails);
      } else {
        console.error("Failed to load inbox:", data.error);
      }
    } catch (error) {
      console.error("Error loading inbox:", error);
    } finally {
      setReloading(false);
    }
  };

  const loadPreviousEmail = (tempEmail: TempEmail) => {
    setEmail(tempEmail.email);
    setTag(tempEmail.tag);
    setEmails([]);
    setSelectedEmail(null);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    alert("Email copied to clipboard!");
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  useEffect(() => {
    if (tag) {
      loadInbox();
      const interval = setInterval(loadInbox, 10000); // Auto-reload every 10 seconds
      return () => clearInterval(interval);
    }
  }, [tag]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              📧 Temporary Mail System
            </h1>
            <p className="text-blue-100">
              Generate temporary email addresses instantly
            </p>
          </div>

          {/* Content */}
          <div className="p-6 md:p-8">
            {/* Saved Emails Sidebar */}
            {savedEmails.length > 0 && (
              <div className="mb-8 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  📝 Previously Generated Emails
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {savedEmails.map((tempEmail) => (
                    <div
                      key={tempEmail._id}
                      onClick={() => loadPreviousEmail(tempEmail)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        tempEmail.tag === tag
                          ? "bg-purple-200 border-2 border-purple-500"
                          : "bg-white border border-purple-300 hover:border-purple-500"
                      }`}
                    >
                      <div className="font-mono text-sm text-gray-800 truncate">
                        {tempEmail.email}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(tempEmail.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Email Generator Section */}
            <div className="mb-8">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={generateEmail}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? "⏳ Generating..." : "🎲 Generate Random"}
                </button>

                <button
                  onClick={() => setShowCustomInput(!showCustomInput)}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  ✏️ Create Custom
                </button>

                {email && tag && (
                  <button
                    onClick={deleteEmail}
                    className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105"
                  >
                    🗑️ Delete Email
                  </button>
                )}
              </div>

              {/* Custom Email Input */}
              {showCustomInput && (
                <div className="mt-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">
                    Create Your Custom Email
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Enter a custom tag (letters, numbers, dots, dashes,
                    underscores only)
                  </p>
                  <div className="flex gap-3">
                    <div className="flex-1 flex items-center bg-white border-2 border-green-300 rounded-lg px-4">
                      <span className="text-gray-500 text-sm">89l86.</span>
                      <input
                        type="text"
                        value={customTag}
                        onChange={(e) =>
                          setCustomTag(e.target.value.toLowerCase())
                        }
                        placeholder="your-custom-tag"
                        className="flex-1 py-3 bg-transparent focus:outline-none text-sm md:text-base"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") createCustomEmail();
                        }}
                      />
                      <span className="text-gray-500 text-sm">
                        @inbox.testmail.app
                      </span>
                    </div>
                    <button
                      onClick={createCustomEmail}
                      disabled={loading || !customTag.trim()}
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg shadow transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ✅ Create
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Email Display */}
            {email && (
              <div className="mb-8 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Temporary Email:
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={email}
                    readOnly
                    className="flex-1 px-4 py-3 bg-white border-2 border-green-300 rounded-lg font-mono text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <button
                    onClick={copyEmail}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg shadow transition-colors duration-200"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>
            )}

            {/* Inbox Section */}
            {tag && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Email List */}
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                      📬 Inbox ({emails.length})
                    </h2>
                    <div className="flex gap-2">
                      <button
                        onClick={loadInbox}
                        disabled={reloading}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow text-sm transition-colors duration-200 disabled:opacity-50"
                      >
                        {reloading ? "⏳" : "🔄"} Reload
                      </button>
                      {emails.length > 0 && (
                        <button
                          onClick={clearInbox}
                          className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg shadow text-sm transition-colors duration-200"
                        >
                          🗑️ Clear All
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {emails.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <p className="text-lg mb-2">📭</p>
                        <p>No emails yet</p>
                        <p className="text-sm mt-1">
                          Waiting for incoming messages...
                        </p>
                      </div>
                    ) : (
                      emails.map((e) => (
                        <div
                          key={e.oid}
                          className={`group relative p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                            selectedEmail?.oid === e.oid
                              ? "bg-blue-100 border-2 border-blue-500 shadow-md"
                              : "bg-white border border-gray-300 hover:border-blue-400 hover:shadow"
                          }`}
                        >
                          <div onClick={() => setSelectedEmail(e)}>
                            <div className="font-semibold text-gray-800 mb-1 truncate">
                              {e.subject || "(No Subject)"}
                            </div>
                            <div className="text-sm text-gray-600 mb-1 truncate">
                              From: {e.from}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatDate(e.timestamp)}
                            </div>
                          </div>
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              deleteMessage(e.oid);
                            }}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg text-xs transition-all duration-200"
                            title="Delete message"
                          >
                            🗑️
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Email Content */}
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">
                    📄 Email Content
                  </h2>

                  {selectedEmail ? (
                    <div className="bg-white rounded-lg p-6 border border-gray-300 max-h-[600px] overflow-y-auto">
                      <div className="mb-4 pb-4 border-b border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-3">
                          {selectedEmail.subject || "(No Subject)"}
                        </h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p>
                            <strong>From:</strong> {selectedEmail.from}
                          </p>
                          <p>
                            <strong>Date:</strong>{" "}
                            {formatDate(selectedEmail.timestamp)}
                          </p>
                        </div>
                      </div>

                      <div className="prose max-w-none">
                        {selectedEmail.html ? (
                          <div
                            dangerouslySetInnerHTML={{
                              __html: selectedEmail.html,
                            }}
                            className="text-gray-800"
                          />
                        ) : (
                          <pre className="whitespace-pre-wrap font-sans text-gray-800">
                            {selectedEmail.text || "No content available"}
                          </pre>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <p className="text-lg mb-2">📧</p>
                      <p>Select an email to view its content</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!tag && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg mb-2">👆</p>
                <p>Click "Generate New Email" to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p className="text-sm">Powered by testmail.app</p>
        </div>
      </div>
    </div>
  );
}
