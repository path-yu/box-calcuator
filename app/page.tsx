'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useMemo } from 'react';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import { AttachmentTable } from '@/components/attachment-table';
import { CalculationResults } from '@/components/calculation-results';
import { StructuralSuggestions } from '@/components/structural-suggestions';
import { calculateBox, Equipment, Attachment } from '@/lib/calculations';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BoxVisualizer } from '@/components/box-visualizer';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useLanguage } from '@/components/language-context';

const formSchema = z.object({
  equipment: z.object({
    width: z.number().min(0.1, 'Width must be at least 0.1 m'),
    height: z.number().min(0.1, 'Height must be at least 0.1 m'),
    depth: z.number().min(0.1, 'Depth must be at least 0.1 m'),
    weight: z.number().min(0, 'Weight cannot be negative'),
  }),
  attachments: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      protrusionX: z.number().min(0),
      protrusionY: z.number().min(0),
      protrusionZ: z.number().min(0),
      weight: z.number().min(0),
    })
  ),
  wallThickness: z.number().min(0.05, 'Wall thickness must be at least 0.05 m').max(1),
  materialThickness: z.number().min(0.01, 'Material thickness must be at least 0.01 m').max(0.5),
});

type FormValues = z.infer<typeof formSchema>;

export default function BoxCalculatorPage() {
  const { t } = useLanguage();
  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      equipment: {
        width: 1.5,
        height: 1.2,
        depth: 0.8,
        weight: 150,
      },
      attachments: [],
      wallThickness: 0.15,
      materialThickness: 0.05,
    },
    mode: 'onChange',
  });

  const equipment = methods.watch('equipment');
  const attachments = methods.watch('attachments');
  const wallThickness = methods.watch('wallThickness');
  const materialThickness = methods.watch('materialThickness');

  const calculation = useMemo(() => {
    if (!equipment || equipment.width < 0.1 || equipment.height < 0.1 || equipment.depth < 0.1) {
      return null;
    }
    return calculateBox(equipment, attachments || [], wallThickness, materialThickness);
  }, [equipment, attachments, wallThickness, materialThickness]);

  const handleReset = () => {
    methods.reset();
  };

  return (
    <FormProvider {...methods}>
      <div className="h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
        {/* Header */}
        <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 shadow-lg px-6 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">{t('header.title')}</h1>
                  <p className="text-slate-300 text-sm">{t('header.subtitle')}</p>
                </div>
              </div>
              <LanguageSwitcher />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <PanelGroup direction="horizontal">
            {/* Left Panel - Input */}
            <Panel defaultSize={40} minSize={30} className="bg-white">
              <div className="h-full overflow-y-auto p-6 space-y-4">
                <div className="space-y-4">
                  <AttachmentTable />

                  {/* Wall and Material Settings */}
                  <Card className="border-l-4 border-l-orange-500 p-4">
                    <h3 className="text-sm font-semibold mb-3">{t('materials.title')}</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-gray-700">
                          {t('materials.wallThickness')}: {wallThickness.toFixed(3)}
                        </label>
                        <input
                          type="range"
                          min="0.05"
                          max="1"
                          step="0.01"
                          value={wallThickness}
                          onChange={(e) => methods.setValue('wallThickness', parseFloat(e.target.value))}
                          className="w-full mt-2"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {(wallThickness * 100).toFixed(0)} mm
                        </p>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-gray-700">
                          {t('materials.clearance')}: {materialThickness.toFixed(3)}
                        </label>
                        <input
                          type="range"
                          min="0.01"
                          max="0.5"
                          step="0.01"
                          value={materialThickness}
                          onChange={(e) => methods.setValue('materialThickness', parseFloat(e.target.value))}
                          className="w-full mt-2"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {(materialThickness * 100).toFixed(1)} mm
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Button onClick={handleReset} variant="outline" className="w-full">
                    Reset All Values
                  </Button>
                </div>
              </div>
            </Panel>

            {/* Resizer */}
            <PanelResizeHandle className="w-1 bg-gray-200 hover:bg-blue-400 transition-colors cursor-col-resize" />

            {/* Right Panel - Results */}
            <Panel defaultSize={60} minSize={30} className="bg-slate-50">
              <div className="h-full overflow-y-auto p-6 space-y-4">
                {calculation ? (
                  <>
                    <BoxVisualizer result={calculation} />
                    <CalculationResults result={calculation} />
                    <StructuralSuggestions suggestions={calculation.structuralSuggestions} />

                    {/* Quick Stats */}
                    <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-0 p-4">
                      <h3 className="text-sm font-semibold mb-3">Quick Statistics</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white/10 p-2 rounded">
                          <p className="text-xs text-gray-300">Space Efficiency</p>
                          <p className="text-lg font-bold">
                            {(((equipment.width * equipment.height * equipment.depth) / (calculation.innerBoxWidth * calculation.innerBoxHeight * calculation.innerBoxDepth)) * 100).toFixed(1)}%
                          </p>
                        </div>
                        <div className="bg-white/10 p-2 rounded">
                          <p className="text-xs text-gray-300">Wall/Total Ratio</p>
                          <p className="text-lg font-bold">
                            {(((calculation.outerBoxWidth * calculation.outerBoxHeight * calculation.outerBoxDepth - calculation.innerBoxWidth * calculation.innerBoxHeight * calculation.innerBoxDepth) / (calculation.outerBoxWidth * calculation.outerBoxHeight * calculation.outerBoxDepth)) * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    </Card>
                  </>
                ) : (
                  <Card className="p-8 text-center">
                    <p className="text-gray-500">Enter equipment dimensions to see calculations</p>
                  </Card>
                )}
              </div>
            </Panel>
          </PanelGroup>
        </div>
      </div>
    </FormProvider>
  );
}
