
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import ThemeInput from "./ThemeInput.jsx";
import LoadingStatus from "./LoadingStatus.jsx";
import { API_BASE_URL } from "../config.js";

const POLL_INTERVAL = 5000;
const MAX_POLL_ATTEMPTS = 60;

function StoryGenerator() {
    const navigate = useNavigate();

    const [theme, setTheme] = useState("");
    const [jobId, setJobId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [jobStatus, setJobStatus] = useState(null);
    const [error, setError] = useState(null);

    const timerRef = useRef(null);
    const attemptsRef = useRef(0);
    const activeRef = useRef(false);
    const requestRef = useRef(null);

    const stopPolling = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        if (requestRef.current) {
            requestRef.current.abort();
            requestRef.current = null;
        }

        activeRef.current = false;
    }, []);

    useEffect(() => {
        return () => {
            stopPolling();
        };
    }, [stopPolling]);

    const pollJobStatus = useCallback(async (id) => {
        if (!activeRef.current) return;

        if (attemptsRef.current >= MAX_POLL_ATTEMPTS) {
            setError(
                "Story generation is taking too long. Please try again."
            );
            setLoading(false);
            stopPolling();
            return;
        }

        attemptsRef.current += 1;

        const controller = new AbortController();
        requestRef.current = controller;

        try {
            console.log(
                `Polling attempt ${attemptsRef.current} for job: ${id}`
            );

            const response = await axios.get(
                `${API_BASE_URL}/jobs/${id}`,
                {
                    timeout: 15000,
                    signal: controller.signal,
                    withCredentials: true
                }
            );

            if (!activeRef.current) return;

            const { status, story_id, error: jobError } = response.data;

            console.log("Job status:", status);

            setJobStatus(status);

            if (status === "completed") {
                if (!story_id) {
                    setError(
                        "Story completed, but no story ID was returned."
                    );
                    setLoading(false);
                    stopPolling();
                    return;
                }

                stopPolling();
                setLoading(false);
                navigate(`/story/${story_id}`);
                return;
            }

            if (status === "failed" || jobError) {
                setError(jobError || "Story generation failed.");
                setLoading(false);
                stopPolling();
                return;
            }

            // Schedule the next request.
            timerRef.current = setTimeout(() => {
                timerRef.current = null;
                pollJobStatus(id);
            }, POLL_INTERVAL);

        } catch (e) {
            if (!activeRef.current || axios.isCancel(e)) return;

            console.error("Polling error:", e);

            // Retry temporary errors.
            timerRef.current = setTimeout(() => {
                timerRef.current = null;
                pollJobStatus(id);
            }, POLL_INTERVAL);

        } finally {
            if (requestRef.current === controller) {
                requestRef.current = null;
            }
        }
    }, [navigate, stopPolling]);

    const generateStory = async (newTheme) => {
        if (loading) return;

        stopPolling();

        attemptsRef.current = 0;

        setLoading(true);
        setError(null);
        setJobId(null);
        setJobStatus(null);
        setTheme(newTheme);

        // Enable polling before creating the job.
        activeRef.current = true;

        try {
            const response = await axios.post(
                `${API_BASE_URL}/stories/create`,
                { theme: newTheme },
                { timeout: 30000,
                        withCredentials: true
                }
            );

            if (!activeRef.current) return;

            const { job_id, status } = response.data;

            if (!job_id) {
                throw new Error("Backend did not return a job ID.");
            }

            setJobId(job_id);
            setJobStatus(status);

            // Start polling immediately.
            pollJobStatus(job_id);

        } catch (e) {
            if (!activeRef.current) return;

            console.error("Story creation error:", e);

            setError(`Failed to generate story: ${e.message}`);
            setLoading(false);
            stopPolling();
        }
    };

    const reset = () => {
        stopPolling();

        attemptsRef.current = 0;

        setJobId(null);
        setJobStatus(null);
        setError(null);
        setTheme("");
        setLoading(false);
    };

    return (
        <div className="story-generator">

            {error && (
                <div className="error-message">
                    <p>{error}</p>
                    <button onClick={reset}>
                        Try Again
                    </button>
                </div>
            )}

            {!jobId && !error && !loading && (
                <ThemeInput onSubmit={generateStory} />
            )}

            {loading && (
                <LoadingStatus theme={theme} />
            )}

        </div>
    );
}

export default StoryGenerator;
