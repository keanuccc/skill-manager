"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { TriangleAlert } from "lucide-react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackMessage?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="max-w-sm w-full rounded-2xl border border-border/70 bg-card/70 p-8 text-center space-y-4 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.2)] backdrop-blur-sm animate-scale-in">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/10 text-destructive">
              <TriangleAlert size={22} />
            </div>
            <h2 className="text-lg font-semibold tracking-tight">
              {this.props.fallbackMessage || "Something went wrong"}
            </h2>
            <p className="text-muted-foreground text-xs font-code break-all">
              {this.state.error?.message}
            </p>
            <Button onClick={() => window.location.reload()}>Reload page</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
