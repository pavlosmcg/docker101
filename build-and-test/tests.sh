#!/bin/bash
set -e

mono /build/tools/nuget/nuget.exe install NUnit.Runners -Version 2.6.3 -Source /build/local-packages -OutputDirectory /build/tools -NonInteractive
mono /build/tools/NUnit.Runners.2.6.3/tools/nunit-console.exe /build/Assembler.Tests/bin/Debug/Assembler.Tests.dll -nologo
