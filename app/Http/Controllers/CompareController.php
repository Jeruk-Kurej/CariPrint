<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompareSelectedRequest;
use App\Services\Pricing\PriceComparison;
use Inertia\Inertia;
use Inertia\Response;

class CompareController extends Controller
{
    public function index(PriceComparison $comparison): Response
    {
        return Inertia::render('compare/index', $comparison->forAllShops());
    }

    public function selected(CompareSelectedRequest $request, PriceComparison $comparison): Response
    {
        return Inertia::render('compare/selected', $comparison->forShops($request->slugs()));
    }
}
