'use client';

import { CalculationResult } from '@/lib/calculations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/language-context';

interface CalculationResultsProps {
  result: CalculationResult;
}

export function CalculationResults({ result }: CalculationResultsProps) {
  const { t } = useLanguage();
  
  return (
    <Card className="border-l-4 border-l-purple-500">
      <CardHeader>
        <CardTitle className="text-lg">{t('results.title')}</CardTitle>
        <CardDescription>{t('results.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-700 font-semibold mb-2 uppercase tracking-wide">{t('results.innerDimensions')}</p>
            <div className="space-y-1 text-sm">
              <p>
                <span className="text-gray-600">Width:</span>{' '}
                <span className="font-mono font-bold text-blue-700">{result.innerBoxWidth.toFixed(3)} m</span>
              </p>
              <p>
                <span className="text-gray-600">Height:</span>{' '}
                <span className="font-mono font-bold text-blue-700">{result.innerBoxHeight.toFixed(3)} m</span>
              </p>
              <p>
                <span className="text-gray-600">Depth:</span>{' '}
                <span className="font-mono font-bold text-blue-700">{result.innerBoxDepth.toFixed(3)} m</span>
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
            <p className="text-xs text-green-700 font-semibold mb-2 uppercase tracking-wide">{t('results.outerDimensions')}</p>
            <div className="space-y-1 text-sm">
              <p>
                <span className="text-gray-600">Width:</span>{' '}
                <span className="font-mono font-bold text-green-700">{result.outerBoxWidth.toFixed(3)} m</span>
              </p>
              <p>
                <span className="text-gray-600">Height:</span>{' '}
                <span className="font-mono font-bold text-green-700">{result.outerBoxHeight.toFixed(3)} m</span>
              </p>
              <p>
                <span className="text-gray-600">Depth:</span>{' '}
                <span className="font-mono font-bold text-green-700">{result.outerBoxDepth.toFixed(3)} m</span>
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
            <p className="text-xs text-orange-700 font-semibold mb-2 uppercase tracking-wide">{t('results.totalWeight')}</p>
            <p className="text-3xl font-bold text-orange-700">{result.totalWeight.toFixed(1)} kg</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
            <p className="text-xs text-purple-700 font-semibold mb-2 uppercase tracking-wide">{t('materials.wallThickness')}</p>
            <p className="text-3xl font-bold text-purple-700">{(result.wallThickness * 100).toFixed(0)} mm</p>
          </div>
        </div>

        <div className="space-y-2 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <p className="text-xs text-slate-600 font-semibold uppercase tracking-wide mb-3">{t('results.subtitle')}</p>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('materials.clearance')}:</span>
              <span className="font-mono font-semibold">{(result.materialThickness * 100).toFixed(1)} mm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Inner Volume:</span>
              <span className="font-mono font-semibold">
                {(result.innerBoxWidth * result.innerBoxHeight * result.innerBoxDepth).toFixed(2)} m³
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Outer Volume:</span>
              <span className="font-mono font-semibold">
                {(result.outerBoxWidth * result.outerBoxHeight * result.outerBoxDepth).toFixed(2)} m³
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
