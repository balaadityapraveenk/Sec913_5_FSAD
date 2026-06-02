import React, { useState } from 'react';
import { callApi } from '../lib';
import './JwtUtility.css';

const JwtUtility = () => {
    const [backend, setBackend] = useState('springboot'); // 'springboot' or 'fastapi'
    const [inputs, setInputs] = useState({ val1: '', val2: '', val3: '' });
    const [generatedToken, setGeneratedToken] = useState('');
    const [tokenToVerify, setTokenToVerify] = useState('');
    const [verificationResult, setVerificationResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const getBackendUrl = (endpoint) => {
        if (backend === 'springboot') {
            return 'http://localhost:8000/authservice' + endpoint;
        } else {
            return 'http://localhost:8001/authservice' + endpoint;
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setInputs((prev) => ({ ...prev, [name]: value }));
    };

    const handleGenerate = () => {
        if (!inputs.val1 && !inputs.val2 && !inputs.val3) {
            alert('Please provide at least one input value');
            return;
        }
        setIsLoading(true);
        const url = getBackendUrl('/generateCustomToken');
        callApi('POST', url, inputs, null, (res) => {
            setIsLoading(false);
            if (res.code === 200) {
                setGeneratedToken(res.token);
                // Automatically populate the verify textarea for easier testing
                setTokenToVerify(res.token);
            } else {
                alert('Generation failed: ' + (res.message || 'Unknown error'));
            }
        });
    };

    const handleVerify = () => {
        if (!tokenToVerify) {
            alert('Please enter a token to verify');
            return;
        }
        setIsLoading(true);
        const url = getBackendUrl('/decodeCustomToken');
        callApi('POST', url, { token: tokenToVerify }, null, (res) => {
            setIsLoading(false);
            if (res.code === 200) {
                setVerificationResult({
                    success: true,
                    data: res.data,
                    error: null
                });
            } else {
                setVerificationResult({
                    success: false,
                    data: null,
                    error: res.message || 'Verification failed'
                });
            }
        });
    };

    const copyToClipboard = () => {
        if (!generatedToken) return;
        navigator.clipboard.writeText(generatedToken);
        alert('Token copied to clipboard!');
    };

    const handleTestWrongToken = () => {
        if (generatedToken) {
            const parts = generatedToken.split('.');
            if (parts.length === 3) {
                // Tamper with the signature portion
                const modSignature = parts[2].substring(0, parts[2].length - 5) + 'XYZ98';
                const wrongToken = `${parts[0]}.${parts[1]}.${modSignature}`;
                setTokenToVerify(wrongToken);
            } else {
                setTokenToVerify(generatedToken + 'wrong_extra_characters');
            }
        } else {
            // A dummy signature mismatch token
            setTokenToVerify('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ2YWwxIjoiSm9obiIsInZhbDIiOiJNYW5hZ2VyIiwidmFsMyI6IlByb2QifQ.TAMPERED_SIGNATURE_PART_OF_THE_JWT_TOKEN');
        }
    };

    const handleTestMalformedToken = () => {
        setTokenToVerify('this_is_an_entirely_malformed_token_string_without_dots');
    };

    return (
        <div className="jwt-utility-container">
            <div className="jwt-header-card">
                <h2>JWT Cryptographic Utility & Analyzer</h2>
                <p>Generate signed JSON Web Tokens using standard HMAC-SHA256 and evaluate backend signature validation failures.</p>
                
                <div className="backend-selector-wrapper">
                    <span className="selector-title">Target API Backend:</span>
                    <div className="backend-radio-group">
                        <label className={`radio-card ${backend === 'springboot' ? 'active' : ''}`}>
                            <input 
                                type="radio" 
                                name="backend" 
                                value="springboot" 
                                checked={backend === 'springboot'} 
                                onChange={() => { setBackend('springboot'); setVerificationResult(null); }}
                            />
                            <span className="backend-desc">
                                <span className="backend-name">Spring Boot API</span>
                                <span className="backend-port">Port 8000 • Java</span>
                            </span>
                        </label>
                        <label className={`radio-card ${backend === 'fastapi' ? 'active' : ''}`}>
                            <input 
                                type="radio" 
                                name="backend" 
                                value="fastapi" 
                                checked={backend === 'fastapi'} 
                                onChange={() => { setBackend('fastapi'); setVerificationResult(null); }}
                            />
                            <span className="backend-desc">
                                <span className="backend-name">FastAPI Service</span>
                                <span className="backend-port">Port 8001 • Python</span>
                            </span>
                        </label>
                    </div>
                </div>
            </div>

            <div className="jwt-workspace-grid">
                {/* Generate Panel */}
                <div className="jwt-card left-panel">
                    <h3>1. Token Generator</h3>
                    <p className="card-subtitle">Input three text fields. The server will bundle them as claims in the JWT payload and sign it.</p>
                    
                    <div className="input-field-group">
                        <label>Claim Value 1 (e.g., User ID / Email)</label>
                        <input 
                            type="text" 
                            name="val1" 
                            value={inputs.val1} 
                            onChange={handleInputChange} 
                            placeholder="Enter first text value..."
                            autoComplete="off"
                        />
                    </div>
                    
                    <div className="input-field-group">
                        <label>Claim Value 2 (e.g., Department / Scope)</label>
                        <input 
                            type="text" 
                            name="val2" 
                            value={inputs.val2} 
                            onChange={handleInputChange} 
                            placeholder="Enter second text value..."
                            autoComplete="off"
                        />
                    </div>
                    
                    <div className="input-field-group">
                        <label>Claim Value 3 (e.g., Client App ID)</label>
                        <input 
                            type="text" 
                            name="val3" 
                            value={inputs.val3} 
                            onChange={handleInputChange} 
                            placeholder="Enter third text value..."
                            autoComplete="off"
                        />
                    </div>
                    
                    <button className="generate-btn" onClick={handleGenerate}>
                        Generate JWT Token
                    </button>

                    {generatedToken && (
                        <div className="output-token-area animated-fade-in">
                            <div className="output-header">
                                <label>Generated JWT Code:</label>
                                <button className="copy-btn" onClick={copyToClipboard}>
                                    Copy Token
                                </button>
                            </div>
                            <textarea readOnly value={generatedToken} />
                        </div>
                    )}
                </div>

                {/* Verify Panel */}
                <div className="jwt-card right-panel">
                    <h3>2. Cryptographic Verifier & Decoder</h3>
                    <p className="card-subtitle">Paste any token. The server will verify the signature integrity and decode the values.</p>
                    
                    <div className="input-field-group">
                        <label>Paste JWT Token</label>
                        <textarea 
                            className="paste-token-area"
                            value={tokenToVerify} 
                            onChange={(e) => setTokenToVerify(e.target.value)} 
                            placeholder="Paste your JWT token string here to decode..."
                        />
                    </div>

                    <div className="test-helpers">
                        <span className="helpers-label">Trigger Verification Failures:</span>
                        <div className="helper-buttons">
                            <button className="helper-btn wrong" onClick={handleTestWrongToken}>
                                Tampered Signature (Wrong Token)
                            </button>
                            <button className="helper-btn malformed" onClick={handleTestMalformedToken}>
                                Malformed Format
                            </button>
                        </div>
                    </div>

                    <button className="verify-btn" onClick={handleVerify}>
                        Verify & Decode Token
                    </button>

                    {verificationResult && (
                        <div className={`verification-outcome-box animated-fade-in ${verificationResult.success ? 'success' : 'error'}`}>
                            {verificationResult.success ? (
                                <div className="success-content">
                                    <div className="outcome-header">
                                        <div className="status-indicator success-dot"></div>
                                        <h4>Signature Validated Successfully</h4>
                                    </div>
                                    <p className="outcome-text">
                                        The token payload has been cryptographically validated by the {backend === 'springboot' ? 'Spring Boot' : 'FastAPI'} server. Decoded claims structure:
                                    </p>
                                    <div className="decoded-claims-grid">
                                        <div className="claim-data-item">
                                            <span className="claim-data-label">val1</span>
                                            <span className="claim-data-value">{verificationResult.data.val1 || <span className="empty-val">(null)</span>}</span>
                                        </div>
                                        <div className="claim-data-item">
                                            <span className="claim-data-label">val2</span>
                                            <span className="claim-data-value">{verificationResult.data.val2 || <span className="empty-val">(null)</span>}</span>
                                        </div>
                                        <div className="claim-data-item">
                                            <span className="claim-data-label">val3</span>
                                            <span className="claim-data-value">{verificationResult.data.val3 || <span className="empty-val">(null)</span>}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="error-content">
                                    <div className="outcome-header">
                                        <div className="status-indicator error-dot"></div>
                                        <h4>Token Rejected (Verification Error)</h4>
                                    </div>
                                    <p className="outcome-text">
                                        The cryptographic validation failed on the backend. Below is the parsed error response returned by the server:
                                    </p>
                                    <div className="server-error-snippet">
                                        <code>{verificationResult.error}</code>
                                    </div>
                                    <div className="failure-analysis-card">
                                        <h5>Cryptographic Analysis:</h5>
                                        <p>
                                            {verificationResult.error.toLowerCase().includes('signature') || verificationResult.error.toLowerCase().includes('computed signature')
                                                ? "ANALYSIS: The signature portion of the token was recalculated using the secret key on the server, but it did not match the signature segment appended to the token. This suggests that the header or payload has been tampered with, or the token was signed with a different cryptographic key."
                                                : verificationResult.error.toLowerCase().includes('period') || verificationResult.error.toLowerCase().includes('malformed') || verificationResult.error.toLowerCase().includes('decoding')
                                                ? "ANALYSIS: The token is structurally invalid. A valid JWT must consist of exactly three Base64URL-encoded segments separated by dot ('.') characters (Header, Payload, and Signature). The string provided cannot be parsed."
                                                : verificationResult.error.toLowerCase().includes('expired')
                                                ? "ANALYSIS: The signature matches, but the 'exp' claim inside the token indicates that the validity period of this token has elapsed. The server has rejected it."
                                                : "ANALYSIS: The token has been rejected because it is invalid, tampered, or uses an incompatible token structure or signature algorithm. The server threw a validation exception."
                                            }
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {isLoading && (
                <div className="jwt-spinner-overlay">
                    <div className="jwt-spinner"></div>
                </div>
            )}
        </div>
    );
};

export default JwtUtility;
