#!/bin/bash

# primitives
echo "======================== Adding primitives components... ========================"
echo "Adding Accordion..."
 bunx --bun shadcn@latest add accordion --path src/components/primitives/ -o
 echo "Adding Alert Dialog..."
 bunx --bun shadcn@latest add alert-dialog --path src/components/primitives/ -o
 echo "Adding Avatar..."
 bunx --bun shadcn@latest add avatar --path src/components/primitives/ -o
 echo "Adding Badge..."
 bunx --bun shadcn@latest add badge --path src/components/primitives/ -o
 echo "Adding Button Group..."
 bunx --bun shadcn@latest add button-group --path src/components/primitives/ -o
 echo "Adding Button..."
 bunx --bun shadcn@latest add button --path src/components/primitives/ -o
 echo "Adding Dialog..."
 bunx --bun shadcn@latest add dialog --path src/components/primitives/ -o
 echo "Adding Popover..."
 bunx --bun shadcn@latest add popover --path src/components/primitives/ -o
 echo "Adding Spinner..."
 bunx --bun shadcn@latest add spinner --path src/components/primitives/ -o
 echo "Adding Table..."
 bunx --bun shadcn@latest add table --path src/components/primitives/ -o
 echo "Adding Tabs..."
 bunx --bun shadcn@latest add tabs --path src/components/primitives/ -o
 echo "Adding Tooltip..."
 bunx --bun shadcn@latest add tooltip --path src/components/primitives/ -o

 # display
echo "======================== Adding display components... ========================"
 echo "Adding Breadcrumb..."
 bunx --bun shadcn@latest add breadcrumb --path src/components/display/ -o
 echo "Adding Card..."
 bunx --bun shadcn@latest add card --path src/components/display/ -o
 echo "Adding Empty..."
 bunx --bun shadcn@latest add empty --path src/components/display/ -o
 echo "Adding Item..."
 bunx --bun shadcn@latest add item --path src/components/display/ -o
 echo "Adding Kbd..."
 bunx --bun shadcn@latest add kbd --path src/components/display/ -o
 echo "Adding Navigation Menu..."
 bunx --bun shadcn@latest add navigation-menu --path src/components/display/ -o
 echo "Adding Separator..."
 bunx --bun shadcn@latest add separator --path src/components/display/ -o
 echo "Adding Skeleton..."
 bunx --bun shadcn@latest add skeleton --path src/components/display/ -o

 # forms
echo "======================== Adding form components... ========================"
echo "Adding Checkbox..."
 bunx --bun shadcn@latest add checkbox --path src/components/forms/ -o
echo "Adding Combobox..."
 bunx --bun shadcn@latest add combobox --path src/components/forms/ -o
echo "Adding Dialog..."
 bunx --bun shadcn@latest add dialog --path src/components/forms/ -o
echo "Adding Dropdown Menu..."
 bunx --bun shadcn@latest add dropdown-menu --path src/components/forms/ -o
echo "Adding Field..."
 bunx --bun shadcn@latest add field --path src/components/forms/ -o
echo "Adding Input Group..."
 bunx --bun shadcn@latest add input-group --path src/components/forms/ -o
echo "Adding Input..."
 bunx --bun shadcn@latest add input --path src/components/forms/ -o
echo "Adding Label..."
 bunx --bun shadcn@latest add label --path src/components/forms/ -o
echo "Adding Select..."
 bunx --bun shadcn@latest add select --path src/components/forms/ -o
echo "Adding Slider..."
 bunx --bun shadcn@latest add slider --path src/components/forms/ -o
echo "Adding Switch..."
 bunx --bun shadcn@latest add switch --path src/components/forms/ -o
echo "Adding Textarea..."
 bunx --bun shadcn@latest add textarea --path src/components/forms/ -o

rm src/components/forms/button.tsx
rm src/components/forms/separator.tsx
rm src/components/primitives/separator.tsx

nx lint:fix ui
