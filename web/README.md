# Gridfinity Extended Web Application

A modern web-based interface for creating custom Gridfinity 3D models with full parameter control.

## 🎉 Status: Production Ready

**All core features are complete and fully functional!**

- ✅ All 5 model types supported
- ✅ Complete Basic Cup parameter set (74+ parameters)
- ✅ Real-time validation
- ✅ STL generation and download
- ✅ Modern, responsive UI

---

## Quick Start

### Prerequisites

1. **Node.js 20+** - [Download](https://nodejs.org/)
2. **OpenSCAD** - [Download](https://openscad.org/downloads.html)
   - **Important:** Requires OpenSCAD Developer Version (2021.01+)
   - macOS: `brew install --cask openscad` or download from [OpenSCAD Developer Version](https://openscad.org/downloads.html#snapshots)
   - Make sure OpenSCAD is in your PATH or the app will search common locations
3. **npm or pnpm** - Comes with Node.js

### Installation

```bash
cd web
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

---

## ✨ Features

### Model Types (All 5 Complete)

1. **Basic Cup** - Fully featured with 74+ parameters
   - Core dimensions and options
   - Lip and subdivision controls
   - Base features (magnets, screws, floor options)
   - **Wall Cutout** - Vertical and horizontal cutouts
   - **Wall Pattern** - 7 decorative pattern styles
   - **Finger Slide** - Corner fillets for easier access
   - **Tapered Corner** - Tapered corners
   - **Sliding Lid** - Sliding lid functionality
   - **Floor Pattern** - Decorative floor patterns
   - **Advanced Label Options** - Extended label customization
   - **Extendable** - Extendable sections with tabs
   - **Bottom Text** - Text on bin bottom

2. **Baseplate** - Complete with drawer sizing
   - Standard baseplate parameters
   - **Drawer Sizing & Centering** - Calculate optimal grid size for drawers
   - Half-grid unit suggestions
   - Automatic border calculation for centering

3. **Tray** - Catch-all tray for small items
   - Dimensions and compartment configuration

4. **Item Holder** - Customizable item holders
   - Built-in presets for common items (tools, batteries, cards, cartridges)
   - Custom hole configuration
   - Grid layout options

5. **Drawers** - Modular drawer system
   - Drawer and chest configuration
   - Handle and clearance options

### Core Functionality

- ✅ **Model Selection** - Choose from 5 model types
- ✅ **Parameter Configuration** - Comprehensive parameter forms
- ✅ **Real-time Validation** - Input validation with helpful error messages
- ✅ **STL Generation** - Server-side OpenSCAD execution
- ✅ **File Download** - Automatic STL file download
- ✅ **Error Handling** - Clear error messages and recovery

### UI/UX Features

- ✅ **Organized Interface** - Tabbed forms with accordion sections
- ✅ **Helpful Tooltips** - Contextual help text for parameters
- ✅ **Validation Feedback** - Real-time error display
- ✅ **Responsive Design** - Works on desktop and mobile
- ✅ **Modern Design** - Built with Tailwind CSS and shadcn/ui

---

## 📁 Project Structure

```
web/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   └── generate/      # STL generation endpoint
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── ModelSelector.tsx # Model type selector
│   ├── ParameterForm.tsx # Main parameter form router
│   ├── BaseplateForm.tsx # Baseplate configuration
│   ├── TrayForm.tsx      # Tray configuration
│   ├── ItemHolderForm.tsx # Item holder configuration
│   ├── DrawersForm.tsx   # Drawer system configuration
│   ├── GenerateButton.tsx # STL generation trigger
│   └── ui/               # shadcn/ui components
├── lib/                   # Utilities and types
│   ├── types.ts           # TypeScript type definitions
│   ├── models.ts         # Model metadata and defaults
│   ├── validation.ts    # Parameter validation rules
│   └── drawer-calculator.ts # Drawer sizing logic
└── README.md             # This file
```

---

## 🔧 Technical Details

### Technology Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript 5+
- **Styling:** Tailwind CSS 3.4+
- **UI Components:** shadcn/ui + Radix UI
- **3D Generation:** OpenSCAD CLI
- **File Format:** STL

### Key Features

- **Type Safety:** Full TypeScript coverage
- **Parameter Validation:** Real-time validation with helpful messages
- **Error Handling:** Comprehensive error handling and recovery
- **Path Management:** Automatic OpenSCAD path detection
- **Module Resolution:** Proper handling of OpenSCAD module paths

---

## 📊 Feature Completion Status

### Basic Cup Parameters

| Feature Group | Parameters | Status |
|--------------|------------|--------|
| Core Dimensions | 3 | ✅ Complete |
| General Options | 3 | ✅ Complete |
| Lip Options | 3 | ✅ Complete |
| Subdivisions | 3 | ✅ Complete |
| Base Features | 8 | ✅ Complete |
| Label Options | 2 | ✅ Complete |
| **Wall Cutout** | 12 | ✅ Complete |
| **Wall Pattern** | 17 | ✅ Complete |
| **Finger Slide** | 4 | ✅ Complete |
| **Tapered Corner** | 3 | ✅ Complete |
| **Sliding Lid** | 6 | ✅ Complete |
| **Floor Pattern** | 15 | ✅ Complete |
| **Advanced Labels** | 4 | ✅ Complete |
| **Extendable** | 6 | ✅ Complete |
| **Bottom Text** | 7 | ✅ Complete |
| **Total** | **74+** | ✅ **100%** |

### Other Models

- **Baseplate:** ✅ Complete (including drawer sizing)
- **Tray:** ✅ Complete
- **Item Holder:** ✅ Complete
- **Drawers:** ✅ Complete

---

## 🐛 Troubleshooting

### OpenSCAD not found

The app will automatically search for OpenSCAD in common locations:
- macOS: `/opt/homebrew/bin/openscad`, `/usr/local/bin/openscad`, `/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD`
- Linux: `/usr/bin/openscad`
- Windows: Common installation paths

If OpenSCAD is not found:
1. Make sure OpenSCAD Developer Version is installed
2. Add OpenSCAD to your system PATH
3. Or update the path in `app/api/generate/route.ts`

### Module not found errors

The SCAD files use relative paths. Make sure:
- The `web/` directory is at the same level as the `modules/` directory
- The app is running from the `web/` directory
- The parent directory structure is intact

### Generation fails

1. **Check OpenSCAD version:** Must be Developer Version (2021.01+)
2. **Check OpenSCAD path:** Verify it's accessible
3. **Check modules directory:** Ensure `modules/` folder exists in parent directory
4. **Check browser console:** Look for error messages
5. **Check server logs:** Check terminal output for detailed errors

### Build errors

1. **TypeScript errors:** Run `npx tsc --noEmit` to see all errors
2. **Missing dependencies:** Run `npm install`
3. **Cache issues:** Delete `.next` folder and rebuild

---

## 📚 Documentation

- **[FEATURES_IMPLEMENTED.md](./FEATURES_IMPLEMENTED.md)** - Detailed feature implementation summary
- **[FEATURE_STATUS.md](./FEATURE_STATUS.md)** - Feature completion status (now outdated - all features complete!)
- **[DRAWER_SIZING_FEATURE.md](./DRAWER_SIZING_FEATURE.md)** - Drawer sizing feature documentation
- **[ALL_MODELS_COMPLETE.md](./ALL_MODELS_COMPLETE.md)** - Model types completion status

---

## 🚀 Next Steps (Optional Enhancements)

While all core features are complete, potential future enhancements include:

- [ ] 3D preview system (WebGL/Three.js)
- [ ] Configuration save/load (localStorage or backend)
- [ ] Parameter presets/quick settings
- [ ] Batch generation
- [ ] Model comparison
- [ ] User authentication (for cloud saves)
- [ ] Configuration sharing
- [ ] Export to other formats (OBJ, 3MF)

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📝 License

This project is based on work by:
- Zack Freedman's [voidstarlab](https://www.voidstarlab.com/)
- [vector76](https://github.com/vector76/)'s [gridfinity_openscad](https://github.com/vector76/gridfinity_openscad)

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Powered by [OpenSCAD](https://openscad.org/)

---

**Last Updated:** 2024  
**Status:** Production Ready ✅
