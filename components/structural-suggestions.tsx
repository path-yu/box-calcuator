'use client';

import { StructuralSuggestion } from '@/lib/calculations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Info, AlertTriangle } from 'lucide-react';

interface StructuralSuggestionsProps {
  suggestions: StructuralSuggestion[];
}

export function StructuralSuggestions({ suggestions }: StructuralSuggestionsProps) {
  if (suggestions.length === 0) {
    return (
      <Card className="border-l-4 border-l-amber-500">
        <CardHeader>
          <CardTitle className="text-lg">Structural Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">No structural concerns detected. Design appears optimal.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-l-4 border-l-amber-500">
      <CardHeader>
        <CardTitle className="text-lg">Structural Recommendations</CardTitle>
        <CardDescription>Analysis and suggestions for box design optimization</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className={`p-3 rounded-lg border-l-4 ${
              suggestion.severity === 'critical'
                ? 'bg-red-50 border-l-red-500'
                : suggestion.severity === 'warning'
                  ? 'bg-yellow-50 border-l-yellow-500'
                  : 'bg-blue-50 border-l-blue-500'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="pt-0.5">
                {suggestion.severity === 'critical' && (
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                )}
                {suggestion.severity === 'warning' && (
                  <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                )}
                {suggestion.severity === 'info' && (
                  <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm text-gray-900">{suggestion.title}</p>
                  <Badge
                    variant={
                      suggestion.severity === 'critical'
                        ? 'destructive'
                        : suggestion.severity === 'warning'
                          ? 'secondary'
                          : 'outline'
                    }
                    className="text-xs"
                  >
                    {suggestion.severity === 'critical' ? 'Critical' : suggestion.severity === 'warning' ? 'Warning' : 'Info'}
                  </Badge>
                </div>
                <p className="text-xs text-gray-700 mt-1">{suggestion.description}</p>
                <p className="text-xs text-gray-600 mt-2">
                  <span className="font-semibold">Component:</span> {suggestion.component}
                </p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
